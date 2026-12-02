import { Router } from 'express';
import { uploadSingleImage, uploadMultipleImages } from '../controllers/upload.controller.js';
import upload from '../config/multer.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/rbac.middleware.js';

const router = Router();

// Only authenticated vendors and admins can upload media
router.post(
  '/image',
  authenticate,
  authorize('vendor', 'admin'),
  upload.single('image'),
  uploadSingleImage
);

router.post(
  '/images',
  authenticate,
  authorize('vendor', 'admin'),
  upload.array('images', 5),
  uploadMultipleImages
);

export default router;
