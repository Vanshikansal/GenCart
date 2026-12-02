import Address from '../models/Address.js';
import ApiError from '../utils/ApiError.js';

export class AddressService {
  static async getAddresses(userId) {
    return Address.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 });
  }

  static async getAddressById(userId, addressId) {
    const address = await Address.findOne({ _id: addressId, user: userId });
    if (!address) {
      throw ApiError.notFound('Address not found');
    }
    return address;
  }

  static async createAddress(userId, data) {
    if (data.isDefault) {
      await Address.updateMany({ user: userId }, { isDefault: false });
    } else {
      // If user has no addresses yet, make this one default
      const count = await Address.countDocuments({ user: userId });
      if (count === 0) {
        data.isDefault = true;
      }
    }

    const address = await Address.create({
      ...data,
      user: userId,
    });

    return address;
  }

  static async updateAddress(userId, addressId, data) {
    if (data.isDefault) {
      await Address.updateMany({ user: userId }, { isDefault: false });
    }

    const address = await Address.findOneAndUpdate(
      { _id: addressId, user: userId },
      data,
      { new: true, runValidators: true }
    );

    if (!address) {
      throw ApiError.notFound('Address not found');
    }

    return address;
  }

  static async deleteAddress(userId, addressId) {
    const address = await Address.findOneAndDelete({ _id: addressId, user: userId });
    if (!address) {
      throw ApiError.notFound('Address not found');
    }

    // If deleted address was default, set another address as default
    if (address.isDefault) {
      const remaining = await Address.findOne({ user: userId }).sort({ createdAt: -1 });
      if (remaining) {
        remaining.isDefault = true;
        await remaining.save();
      }
    }

    return { success: true, message: 'Address removed successfully' };
  }

  static async setDefaultAddress(userId, addressId) {
    await Address.updateMany({ user: userId }, { isDefault: false });
    const address = await Address.findOneAndUpdate(
      { _id: addressId, user: userId },
      { isDefault: true },
      { new: true }
    );

    if (!address) {
      throw ApiError.notFound('Address not found');
    }

    return address;
  }
}

export default AddressService;
