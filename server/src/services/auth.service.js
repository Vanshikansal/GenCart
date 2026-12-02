import crypto from 'crypto';
import User from '../models/User.js';
import VendorProfile from '../models/VendorProfile.js';
import { ApiError } from '../utils/ApiError.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/token.js';

export class AuthService {
  static async registerCustomer({ name, email, password }) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw ApiError.conflict('An account with this email address already exists.');
    }

    const user = new User({
      name,
      email,
      password,
      role: 'customer',
      status: 'active',
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshTokens = [refreshToken];
    await user.save();

    return { user, accessToken, refreshToken };
  }

  static async registerVendor({ name, email, password, storeName, storeDescription }) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw ApiError.conflict('An account with this email address already exists.');
    }

    const user = new User({
      name,
      email,
      password,
      role: 'vendor',
      status: 'pending', // Pending admin approval
      vendorProfile: {
        storeName,
        storeDescription: storeDescription || '',
      },
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshTokens = [refreshToken];
    await user.save();

    // Create corresponding VendorProfile document
    await VendorProfile.create({
      user: user._id,
      storeName,
      description: storeDescription || '',
      contactEmail: email,
      status: 'pending',
    });

    return {
      user,
      accessToken,
      refreshToken,
      pendingApproval: true,
      message: 'Vendor registration submitted successfully. Account is pending administrator review.',
    };
  }

  static async login({ email, password }) {
    const user = await User.findOne({ email }).select('+password +refreshTokens');

    if (!user || !(await user.comparePassword(password))) {
      throw ApiError.unauthorized('Invalid email or password.');
    }

    if (user.status === 'suspended') {
      throw ApiError.forbidden('Your account has been suspended. Please contact customer support.');
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Keep at most 5 concurrent active sessions
    const activeTokens = (user.refreshTokens || []).slice(-4);
    activeTokens.push(refreshToken);
    user.refreshTokens = activeTokens;
    await user.save();

    return { user, accessToken, refreshToken };
  }

  static async refreshToken(incomingRefreshToken) {
    if (!incomingRefreshToken) {
      throw ApiError.unauthorized('Refresh token is required.');
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(incomingRefreshToken);
    } catch (_err) {
      throw ApiError.unauthorized('Invalid or expired refresh token.');
    }

    // Use findOneAndUpdate for atomic token rotation to avoid Mongoose VersionError
    // when concurrent refresh requests race against the same document.
    // First, atomically remove the incoming token from the array.
    const user = await User.findOneAndUpdate(
      { _id: decoded.id, refreshTokens: incomingRefreshToken },
      { $pull: { refreshTokens: incomingRefreshToken } },
      { new: true }
    );

    // If no document matched, the token was not found — either the user doesn't exist
    // or the token was already used (reuse detection).
    if (!user) {
      // Check if user exists at all to distinguish "reuse" from "user not found"
      const existingUser = await User.findById(decoded.id).select('+refreshTokens');
      if (!existingUser) {
        throw ApiError.unauthorized('User not found.');
      }
      // Token not in list — possible reuse attack, revoke all sessions
      await User.findByIdAndUpdate(decoded.id, { $set: { refreshTokens: [] } });
      throw ApiError.unauthorized(
        'Reused or invalidated refresh token detected. All active sessions have been revoked for security.'
      );
    }

    if (user.status === 'suspended') {
      throw ApiError.forbidden('Your account has been suspended.');
    }

    // Issue new token pair and atomically push new refresh token
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    await User.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: newRefreshToken },
    });

    return {
      user,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  static async logout(userId, incomingRefreshToken) {
    if (userId && incomingRefreshToken) {
      const user = await User.findById(userId).select('+refreshTokens');
      if (user && user.refreshTokens) {
        user.refreshTokens = user.refreshTokens.filter((t) => t !== incomingRefreshToken);
        await user.save();
      }
    }
  }

  static async forgotPassword(email) {
    const user = await User.findOne({ email });
    if (!user) {
      // Return neutral success response to prevent email enumeration attacks
      return { success: true };
    }

    // Generate unhashed reset token
    const rawResetToken = crypto.randomBytes(32).toString('hex');

    // Hash token for database storage
    user.passwordResetToken = crypto.createHash('sha256').update(rawResetToken).digest('hex');
    user.passwordResetExpires = Date.now() + 30 * 60 * 1000; // 30 minutes validity
    await user.save({ validateBeforeSave: false });

    return {
      success: true,
      resetToken: rawResetToken, // Exposed in development/testing mode
      email: user.email,
    };
  }

  static async resetPassword(resetToken, newPassword) {
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    }).select('+passwordResetToken +passwordResetExpires +refreshTokens');

    if (!user) {
      throw ApiError.badRequest('Password reset token is invalid or has expired.');
    }

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    // Invalidate all active sessions upon password reset
    user.refreshTokens = [];
    await user.save();

    return { success: true, message: 'Password has been reset successfully. Please log in.' };
  }
}

export default AuthService;
