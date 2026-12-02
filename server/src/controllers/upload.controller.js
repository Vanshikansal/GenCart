import UploadService from '../services/upload.service.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';

export async function uploadSingleImage(req, res, next) {
  try {
    if (!req.file) {
      throw ApiError.badRequest('Please upload an image file');
    }
    const uploaded = await UploadService.processFile(req.file, req);
    return ApiResponse.created(res, uploaded, 'Image uploaded successfully');
  } catch (error) {
    next(error);
  }
}

export async function uploadMultipleImages(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) {
      throw ApiError.badRequest('Please upload at least one image file');
    }
    const uploaded = await UploadService.processMultipleFiles(req.files, req);
    return ApiResponse.created(res, { images: uploaded }, 'Images uploaded successfully');
  } catch (error) {
    next(error);
  }
}

export default { uploadSingleImage, uploadMultipleImages };
