import jwt from 'jsonwebtoken';
import config from '../config/index.js';

export function generateAccessToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    config.jwt.accessSecret,
    { expiresIn: config.jwt.accessExpiresIn }
  );
}

export function generateRefreshToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
    },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshExpiresIn }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, config.jwt.accessSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, config.jwt.refreshSecret);
}

export function setRefreshTokenCookie(res, token) {
  const isProduction = config.isProduction;
  const isCrossSite = process.env.CROSS_SITE_COOKIES === 'true';
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? (isCrossSite ? 'none' : 'lax') : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  });
}

export function clearRefreshTokenCookie(res) {
  const isProduction = config.isProduction;
  const isCrossSite = process.env.CROSS_SITE_COOKIES === 'true';
  res.cookie('refreshToken', '', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? (isCrossSite ? 'none' : 'lax') : 'lax',
    expires: new Date(0),
    path: '/',
  });
}

export default {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
};
