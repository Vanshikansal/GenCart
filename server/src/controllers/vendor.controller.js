import VendorService from '../services/vendor.service.js';
import ApiResponse from '../utils/ApiResponse.js';

export async function getVendors(req, res, next) {
  try {
    const { status, search, page, limit } = req.query;
    const result = await VendorService.getAllVendors({ status, search, page, limit });
    return ApiResponse.success(res, result.vendors, 'Vendors fetched successfully', 200, result.pagination);
  } catch (error) {
    next(error);
  }
}

export async function getVendorStorefront(req, res, next) {
  try {
    const result = await VendorService.getVendorStorefront(req.params.slug);
    return ApiResponse.success(res, result, 'Vendor storefront fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function getMyVendorProfile(req, res, next) {
  try {
    const profile = await VendorService.getVendorProfileByUserId(req.user._id);
    return ApiResponse.success(res, profile, 'Vendor profile fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function updateMyVendorProfile(req, res, next) {
  try {
    const profile = await VendorService.updateVendorProfile(req.user._id, req.body);
    return ApiResponse.success(res, profile, 'Vendor profile updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function moderateVendor(req, res, next) {
  try {
    const { status, rejectionReason } = req.body;
    const vendor = await VendorService.moderateVendor(
      req.params.id,
      { status, rejectionReason },
      req.user._id
    );
    return ApiResponse.success(res, vendor, `Vendor application status updated to: ${status}`);
  } catch (error) {
    next(error);
  }
}

export default {
  getVendors,
  getVendorStorefront,
  getMyVendorProfile,
  updateMyVendorProfile,
  moderateVendor,
};
