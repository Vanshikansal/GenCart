import config from '../config/index.js';
import logger from '../utils/logger.js';

export class UploadService {
  static async processFile(file, req) {
    if (!file) return null;

    // Cloudinary can be wired here if CLOUDINARY_URL or keys are provided
    const isCloudinaryConfigured = Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    );

    if (isCloudinaryConfigured) {
      try {
        // Dynamic import to keep optional
        const cloudinary = await import('cloudinary');
        cloudinary.v2.config({
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET,
        });

        const uploadResult = await cloudinary.v2.uploader.upload(file.path, {
          folder: 'gencart_products',
        });

        return {
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id,
        };
      } catch (err) {
        logger.warn('Cloudinary upload failed, using local disk fallback:', err.message);
      }
    }

    // Local Disk Fallback
    const protocol = req.protocol || 'http';
    const host = req.get('host') || `localhost:${config.port}`;
    const fileUrl = `${protocol}://${host}/uploads/${file.filename}`;

    return {
      url: fileUrl,
      publicId: file.filename,
    };
  }

  static async processMultipleFiles(files, req) {
    if (!files || !Array.isArray(files)) return [];
    const results = [];
    for (const file of files) {
      const processed = await this.processFile(file, req);
      if (processed) results.push(processed);
    }
    return results;
  }
}

export default UploadService;
