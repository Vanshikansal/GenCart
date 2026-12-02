import AddressService from '../services/address.service.js';
import ApiResponse from '../utils/ApiResponse.js';

export async function getAddresses(req, res, next) {
  try {
    const addresses = await AddressService.getAddresses(req.user._id);
    return ApiResponse.success(res, addresses, 'Addresses fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function getAddressById(req, res, next) {
  try {
    const address = await AddressService.getAddressById(req.user._id, req.params.id);
    return ApiResponse.success(res, address, 'Address fetched');
  } catch (error) {
    next(error);
  }
}

export async function createAddress(req, res, next) {
  try {
    const address = await AddressService.createAddress(req.user._id, req.body);
    return ApiResponse.success(res, address, 'Address created successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function updateAddress(req, res, next) {
  try {
    const address = await AddressService.updateAddress(req.user._id, req.params.id, req.body);
    return ApiResponse.success(res, address, 'Address updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function deleteAddress(req, res, next) {
  try {
    const result = await AddressService.deleteAddress(req.user._id, req.params.id);
    return ApiResponse.success(res, result, 'Address deleted successfully');
  } catch (error) {
    next(error);
  }
}

export async function setDefaultAddress(req, res, next) {
  try {
    const address = await AddressService.setDefaultAddress(req.user._id, req.params.id);
    return ApiResponse.success(res, address, 'Default address updated');
  } catch (error) {
    next(error);
  }
}
