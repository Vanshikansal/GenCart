import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Plus,
  Edit2,
  Trash2,
  Star,
  Home,
  Briefcase,
  Phone,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { AddressFormModal } from '../components/common/AddressFormModal';

export function Addresses() {
  const { user } = useAuthStore();
  const toast = useToast();
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const fetchAddresses = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/addresses');
      setAddresses(res.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load addresses', 'Error');
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  const handleSave = async (formData, addressId) => {
    setIsSaving(true);
    try {
      if (addressId) {
        await api.put(`/addresses/${addressId}`, formData);
        toast.success('Shipping address updated.', 'Address Saved');
      } else {
        await api.post('/addresses', formData);
        toast.success('New shipping address added.', 'Address Added');
      }
      setModalOpen(false);
      setEditingAddress(null);
      await fetchAddresses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save address', 'Save Failed');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      await api.put(`/addresses/${addressId}/default`);
      toast.success('Primary shipping address updated.', 'Default Updated');
      await fetchAddresses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update default address', 'Error');
    }
  };

  const handleDelete = async (addressId) => {
    if (!window.confirm('Remove this shipping address?')) return;
    try {
      await api.delete(`/addresses/${addressId}`);
      toast.info('Shipping address removed.', 'Address Deleted');
      await fetchAddresses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete address', 'Delete Failed');
    }
  };

  const getLabelIcon = (label) => {
    if (label === 'Work') return Briefcase;
    if (label === 'Other') return MapPin;
    return Home;
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-5">
        <div>
          <h1 className="text-3xl font-black text-surface-900 dark:text-white flex items-center gap-3">
            <MapPin className="w-8 h-8 text-brand-500" />
            Saved Shipping Addresses
          </h1>
          <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
            Manage delivery destinations for fast multi-vendor checkout.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/checkout">
            <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Go to Checkout
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingAddress(null);
              setModalOpen(true);
            }}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Address
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      ) : addresses.length === 0 ? (
        <div className="text-center py-16 bg-surface-50/50 dark:bg-surface-900/30 rounded-3xl border border-dashed border-surface-200 dark:border-surface-800 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mx-auto text-surface-400">
            <MapPin className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-surface-900 dark:text-white">
              No saved addresses yet
            </h3>
            <p className="text-surface-500 text-sm mt-1">
              Add your home or office delivery address for one-click checkout.
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => {
              setEditingAddress(null);
              setModalOpen(true);
            }}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Your First Address
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {addresses.map((addr) => {
            const LabelIcon = getLabelIcon(addr.label);
            return (
              <Card
                key={addr._id}
                className={`border-2 transition-all ${
                  addr.isDefault
                    ? 'border-brand-500 bg-brand-50/10 dark:bg-brand-950/15'
                    : 'border-surface-200 dark:border-surface-800'
                }`}
              >
                <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300">
                        <LabelIcon className="w-3.5 h-3.5 text-brand-500" />
                        {addr.label || 'Home'}
                      </span>
                      {addr.isDefault && (
                        <Badge variant="brand" className="text-[10px]">
                          Default
                        </Badge>
                      )}
                    </div>

                    <div className="font-bold text-base text-surface-900 dark:text-white pt-1">
                      {addr.fullName}
                    </div>
                    <p className="text-xs text-surface-600 dark:text-surface-400 leading-relaxed">
                      {addr.street}
                      <br />
                      {addr.city}, {addr.state} {addr.postalCode}
                      <br />
                      {addr.country}
                    </p>
                    <p className="text-xs text-surface-500 flex items-center gap-1.5 pt-1">
                      <Phone className="w-3.5 h-3.5" /> {addr.phone}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-surface-100 dark:border-surface-800 gap-2">
                    {!addr.isDefault ? (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(addr._id)}
                        className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
                      >
                        <Star className="w-3.5 h-3.5" /> Set Default
                      </button>
                    ) : (
                      <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        Primary Address
                      </span>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAddress(addr);
                          setModalOpen(true);
                        }}
                        className="p-2 rounded-xl border border-surface-200 dark:border-surface-700 hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-600 dark:text-surface-300 transition-colors"
                        title="Edit address"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(addr._id)}
                        className="p-2 rounded-xl border border-surface-200 dark:border-surface-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-500 transition-colors"
                        title="Delete address"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <AddressFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingAddress(null);
        }}
        onSave={handleSave}
        initialAddress={editingAddress}
        defaultName={user?.name || ''}
        isSaving={isSaving}
      />
    </div>
  );
}

export default Addresses;
