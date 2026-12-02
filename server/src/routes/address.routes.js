import { Router } from 'express';
import {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from '../controllers/address.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { addressSchema, updateAddressSchema } from '../validators/address.validator.js';

const router = Router();

// Address management requires authentication
router.use(authenticate);

router.get('/', getAddresses);
router.get('/:id', getAddressById);
router.post('/', validate(addressSchema), createAddress);
router.put('/:id', validate(updateAddressSchema), updateAddress);
router.delete('/:id', deleteAddress);
router.put('/:id/default', setDefaultAddress);

export default router;
