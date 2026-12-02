import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Home, Briefcase, MapPin } from 'lucide-react';

const COUNTRIES = [
  'India',
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Germany',
  'Singapore',
  'United Arab Emirates',
];

const LABELS = [
  { value: 'Home', icon: Home },
  { value: 'Work', icon: Briefcase },
  { value: 'Other', icon: MapPin },
];

const emptyAddress = (defaultName = '') => ({
  fullName: defaultName,
  phone: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  label: 'Home',
  isDefault: false,
});

export function AddressFormModal({
  isOpen,
  onClose,
  onSave,
  initialAddress = null,
  defaultName = '',
  isSaving = false,
}) {
  const [form, setForm] = useState(emptyAddress(defaultName));

  useEffect(() => {
    if (isOpen) {
      if (initialAddress) {
        setForm({
          fullName: initialAddress.fullName || '',
          phone: initialAddress.phone || '',
          street: initialAddress.street || '',
          city: initialAddress.city || '',
          state: initialAddress.state || '',
          postalCode: initialAddress.postalCode || '',
          country: initialAddress.country || 'India',
          label: initialAddress.label || 'Home',
          isDefault: Boolean(initialAddress.isDefault),
        });
      } else {
        setForm(emptyAddress(defaultName));
      }
    }
  }, [isOpen, initialAddress, defaultName]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form, initialAddress?._id || null);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialAddress ? 'Edit Shipping Address' : 'Add New Shipping Address'}
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-2">
        {/* Address Label */}
        <div>
          <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1.5">
            Address Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {LABELS.map(({ value, icon: Icon }) => {
              const active = form.label === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm({ ...form, label: value })}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    active
                      ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400'
                      : 'border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 text-surface-600 dark:text-surface-300 hover:border-surface-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {value}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
              Recipient Full Name *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
              placeholder="e.g. Aarav Sharma"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
              Contact Phone Number *
            </label>
            <input
              type="tel"
              required
              minLength={6}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
              placeholder="+91 98765 43210"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
            Street Address / Flat / Landmark *
          </label>
          <input
            type="text"
            required
            minLength={3}
            value={form.street}
            onChange={(e) => setForm({ ...form, street: e.target.value })}
            className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
            placeholder="42 MG Road, Indiranagar"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
              City *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
              placeholder="Bengaluru"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
              State / Province *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
              placeholder="Karnataka"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
              Postal / PIN Code *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
              className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
              placeholder="560038"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
              Country *
            </label>
            <select
              value={COUNTRIES.includes(form.country) ? form.country : 'Other'}
              onChange={(e) =>
                setForm({
                  ...form,
                  country: e.target.value === 'Other' ? '' : e.target.value,
                })
              }
              className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="Other">Other</option>
            </select>
            {!COUNTRIES.includes(form.country) && (
              <input
                type="text"
                required
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                placeholder="Enter country name"
                className="mt-2 w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
              />
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="addressIsDefault"
            checked={form.isDefault}
            onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
            className="rounded text-brand-600 focus:ring-brand-500"
          />
          <label htmlFor="addressIsDefault" className="text-xs text-surface-700 dark:text-surface-300">
            Set as primary default shipping address
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-surface-100 dark:border-surface-800">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSaving}>
            {initialAddress ? 'Update Address' : 'Save Address'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default AddressFormModal;
