import { ApiError } from '../utils/ApiError.js';

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required before authorization.'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `Access denied. Required role: [${roles.join(', ')}]. Your role: [${req.user.role}].`
        )
      );
    }

    next();
  };
}

export function requireApprovedVendor(req, _res, next) {
  if (!req.user) {
    return next(ApiError.unauthorized('Authentication required.'));
  }

  if (req.user.role === 'admin') {
    return next();
  }

  if (req.user.role !== 'vendor') {
    return next(ApiError.forbidden('Only vendors can perform this operation.'));
  }

  if (req.user.status !== 'active') {
    return next(
      ApiError.forbidden(
        'Your vendor account is pending administrator review and approval. Store modifications are restricted.'
      )
    );
  }

  next();
}

export function checkOwnership(getOwnerId) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required.'));
    }

    // Admins bypass ownership checks
    if (req.user.role === 'admin') {
      return next();
    }

    const ownerId = typeof getOwnerId === 'function' ? getOwnerId(req) : req.params[getOwnerId];

    if (!ownerId || req.user._id.toString() !== ownerId.toString()) {
      return next(ApiError.forbidden('You do not have permission to access or modify this resource.'));
    }

    next();
  };
}

export default { authorize, requireApprovedVendor, checkOwnership };
