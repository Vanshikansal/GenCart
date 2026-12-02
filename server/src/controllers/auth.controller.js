import AuthService from '../services/auth.service.js';
import ApiResponse from '../utils/ApiResponse.js';
import { setRefreshTokenCookie, clearRefreshTokenCookie } from '../utils/token.js';
import config from '../config/index.js';

export async function registerCustomer(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const result = await AuthService.registerCustomer({ name, email, password });

    setRefreshTokenCookie(res, result.refreshToken);

    return ApiResponse.created(
      res,
      { user: result.user, accessToken: result.accessToken },
      'Account registered successfully'
    );
  } catch (error) {
    next(error);
  }
}

export async function registerVendor(req, res, next) {
  try {
    const { name, email, password, storeName, storeDescription } = req.body;
    const result = await AuthService.registerVendor({
      name,
      email,
      password,
      storeName,
      storeDescription,
    });

    setRefreshTokenCookie(res, result.refreshToken);

    return ApiResponse.created(
      res,
      {
        user: result.user,
        accessToken: result.accessToken,
        pendingApproval: result.pendingApproval,
      },
      result.message
    );
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await AuthService.login({ email, password });

    setRefreshTokenCookie(res, result.refreshToken);

    return ApiResponse.success(
      res,
      { user: result.user, accessToken: result.accessToken },
      'Logged in successfully'
    );
  } catch (error) {
    next(error);
  }
}

export async function refreshToken(req, res, next) {
  try {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    const result = await AuthService.refreshToken(incomingRefreshToken);

    setRefreshTokenCookie(res, result.refreshToken);

    return ApiResponse.success(
      res,
      { user: result.user, accessToken: result.accessToken },
      'Access token refreshed successfully'
    );
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    const userId = req.user?._id;

    await AuthService.logout(userId, incomingRefreshToken);
    clearRefreshTokenCookie(res);

    return ApiResponse.success(res, null, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    return ApiResponse.success(res, { user: req.user }, 'Current user profile fetched');
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const result = await AuthService.forgotPassword(email);

    return ApiResponse.success(
      res,
      {
        message: 'If the email is registered, password reset instructions have been dispatched.',
        ...(config.isDevelopment && result.resetToken && { debugResetToken: result.resetToken }),
      },
      'Password reset request initiated'
    );
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token } = req.params;
    const { password } = req.body;
    const result = await AuthService.resetPassword(token, password);

    return ApiResponse.success(res, null, result.message);
  } catch (error) {
    next(error);
  }
}

export default {
  registerCustomer,
  registerVendor,
  login,
  refreshToken,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
};
