import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  Truck,
  MapPin,
  Plus,
  ArrowRight,
  ArrowLeft,
  Store,
  Lock,
  Sparkles,
  ShoppingBag,
  Smartphone,
  Landmark,
  Banknote,
  Edit2,
  Trash2,
  Star,
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../lib/api';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { AddressFormModal } from '../components/common/AddressFormModal';
import { trackInteraction } from '../lib/recommendations';

const PAYMENT_MODES = [
  {
    id: 'card',
    label: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, RuPay, Amex',
    icon: CreditCard,
  },
  {
    id: 'upi',
    label: 'UPI Instant Pay',
    subtitle: 'GPay, PhonePe, Paytm, BHIM',
    icon: Smartphone,
  },
  {
    id: 'netbanking',
    label: 'Net Banking',
    subtitle: 'Direct bank transfer',
    icon: Landmark,
  },
  {
    id: 'cod',
    label: 'Cash on Delivery',
    subtitle: 'Pay cash or UPI at doorstep',
    icon: Banknote,
  },
];

const POPULAR_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Chase Bank',
  'Bank of America',
];

function detectCardBrand(digits) {
  if (digits.startsWith('4')) return 'Visa';
  if (/^5[1-5]/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  if (/^6/.test(digits)) return 'RuPay / Discover';
  return 'Card';
}

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function Checkout() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuthStore();
  const { items, totalAmount, clearCart, fetchCart } = useCartStore();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [savingAddress, setSavingAddress] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  // Card inputs
  const [cardData, setCardData] = useState({
    cardNumber: '4242 4242 4242 4242',
    cardExpiry: '12/28',
    cardCvc: '888',
    cardName: user?.name || 'Customer',
  });

  // UPI & Net Banking inputs
  const [upiId, setUpiId] = useState('');
  const [bankName, setBankName] = useState(POPULAR_BANKS[0]);

  useEffect(() => {
    if (user?.name && (!cardData.cardName || cardData.cardName === 'Customer')) {
      setCardData((prev) => ({ ...prev, cardName: user.name }));
    }
  }, [user?.name]);

  const fetchAddresses = useCallback(async () => {
    try {
      const response = await api.get('/addresses');
      const list = response.data.data || [];
      setAddresses(list);
      setSelectedAddressId((prevId) => {
        if (prevId && list.some((a) => a._id === prevId)) return prevId;
        const def = list.find((a) => a.isDefault);
        return def?._id || list[0]?._id || '';
      });
    } catch (_err) {
      // no-op
    }
  }, []);

  useEffect(() => {
    fetchAddresses();
    fetchCart();
  }, [fetchAddresses, fetchCart]);

  const handleSaveAddress = async (formData, addressId) => {
    setSavingAddress(true);
    try {
      let saved;
      if (addressId) {
        const res = await api.put(`/addresses/${addressId}`, formData);
        saved = res.data.data;
        toast.success('Shipping address updated.', 'Address Updated');
      } else {
        const res = await api.post('/addresses', formData);
        saved = res.data.data;
        toast.success('Shipping address added and selected.', 'Address Saved');
      }
      await fetchAddresses();
      if (saved?._id) setSelectedAddressId(saved._id);
      setAddressModalOpen(false);
      setEditingAddress(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save address', 'Error');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (e, addressId) => {
    e.stopPropagation();
    if (!window.confirm('Remove this shipping address?')) return;
    try {
      await api.delete(`/addresses/${addressId}`);
      toast.info('Shipping address removed.', 'Address Deleted');
      await fetchAddresses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete address', 'Error');
    }
  };

  const handleSetDefaultAddress = async (e, addressId) => {
    e.stopPropagation();
    try {
      await api.put(`/addresses/${addressId}/default`);
      toast.success('Default shipping address updated.', 'Default Updated');
      await fetchAddresses();
      setSelectedAddressId(addressId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not set default address', 'Error');
    }
  };

  const selectedAddress =
    addresses.find((a) => a._id === selectedAddressId) ||
    (addresses.length > 0 ? addresses[0] : null);

  const shippingCost = totalAmount >= 100 || totalAmount === 0 ? 0 : 9.99;
  const estimatedTax = Math.round(totalAmount * 0.08 * 100) / 100;
  const grandTotal = Math.round((totalAmount + shippingCost + estimatedTax) * 100) / 100;

  // Group items by vendor
  const vendorGroups = items.reduce((groups, item) => {
    const vendorName = item.product?.vendorProfile?.storeName || 'Verified Marketplace Vendor';
    if (!groups[vendorName]) groups[vendorName] = [];
    groups[vendorName].push(item);
    return groups;
  }, {});

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.warning('Please select or add a shipping address.', 'Address Required');
      return;
    }

    if (items.length === 0) {
      toast.warning('Your shopping cart is empty.', 'Empty Cart');
      navigate('/cart');
      return;
    }

    // Validate active payment mode inputs
    let paymentDetails = {};
    if (paymentMethod === 'card') {
      const digits = cardData.cardNumber.replace(/\D/g, '');
      if (digits.length < 12) {
        toast.warning('Please enter a valid card number.', 'Invalid Card');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardData.cardExpiry)) {
        toast.warning('Please enter expiry as MM/YY.', 'Invalid Expiry');
        return;
      }
      if (!/^\d{3,4}$/.test(cardData.cardCvc)) {
        toast.warning('Please enter a 3 or 4 digit CVC.', 'Invalid CVC');
        return;
      }
      if (!cardData.cardName.trim()) {
        toast.warning('Please enter the cardholder name.', 'Cardholder Required');
        return;
      }
      paymentDetails = {
        cardholderName: cardData.cardName.trim(),
        last4: digits.slice(-4),
        brand: detectCardBrand(digits),
      };
    } else if (paymentMethod === 'upi') {
      if (!/^[\w.\-]+@[\w.\-]+$/.test(upiId.trim())) {
        toast.warning('Please enter a valid UPI ID (e.g., name@okaxis).', 'Invalid UPI ID');
        return;
      }
      paymentDetails = { upiId: upiId.trim() };
    } else if (paymentMethod === 'netbanking') {
      if (!bankName) {
        toast.warning('Please select a bank for Net Banking.', 'Bank Required');
        return;
      }
      paymentDetails = { bankName };
    } else if (paymentMethod === 'cod') {
      paymentDetails = { note: 'Pay via Cash or UPI on delivery' };
    }

    setIsSubmitting(true);
    try {
      const payload = {
        shippingAddress: {
          fullName: selectedAddress.fullName,
          phone: selectedAddress.phone || '+1-555-0199',
          street: selectedAddress.street,
          city: selectedAddress.city,
          state: selectedAddress.state,
          postalCode: selectedAddress.postalCode,
          country: selectedAddress.country || 'India',
          label: selectedAddress.label || 'Home',
        },
        paymentMethod,
        paymentDetails,
      };

      const response = await api.post('/orders/checkout', payload);
      const { order } = response.data.data;

      setCompletedOrder(order);
      await clearCart();

      if (order?.items && order.items.length > 0) {
        order.items.forEach((item) => {
          const pid = item.product?._id || item.product;
          if (pid) {
            trackInteraction('purchase', pid, {
              orderId: order._id,
              orderNumber: order.orderNumber,
              price: item.price,
            });
          }
        });
      }

      toast.success(`Order ${order.orderNumber} placed successfully!`, 'Purchase Confirmed');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Checkout failed. Please review your details and try again.',
        'Checkout Error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatPaymentModeLabel = (method) => {
    switch (method) {
      case 'cod':
        return 'Cash on Delivery';
      case 'upi':
        return 'UPI Instant Pay';
      case 'netbanking':
        return 'Net Banking';
      case 'wallet':
        return 'Digital Wallet';
      default:
        return 'Credit / Debit Card';
    }
  };

  if (completedOrder) {
    const isCod = completedOrder.paymentMethod === 'cod';
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 20 }}
          className="w-24 h-24 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border-2 border-emerald-500 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-xl"
        >
          <CheckCircle2 className="w-12 h-12" />
        </motion.div>

        <div className="space-y-2">
          <Badge variant={isCod ? 'warning' : 'success'} className="px-3 py-1 text-xs">
            {isCod
              ? 'Order Confirmed • Pay on Delivery (COD)'
              : `Payment Confirmed • ${formatPaymentModeLabel(completedOrder.paymentMethod)}`}
          </Badge>
          <h1 className="text-3xl font-black text-surface-900 dark:text-white">
            Thank you for your order!
          </h1>
          <p className="text-surface-600 dark:text-surface-400 text-sm">
            Order Reference:{' '}
            <strong className="font-mono text-brand-600 dark:text-brand-400 text-base">
              {completedOrder.orderNumber}
            </strong>
          </p>
          <p className="text-surface-500 dark:text-surface-400 text-xs max-w-md mx-auto">
            A confirmation receipt and order status details have been sent to{' '}
            <span className="font-semibold">{user?.email}</span>.
          </p>
        </div>

        <Card className="text-left divide-y divide-surface-100 dark:divide-surface-800">
          <div className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-sm">
            <div>
              <div className="text-xs text-surface-500">Shipping To ({completedOrder.shippingAddress?.label || 'Home'})</div>
              <div className="font-bold text-surface-900 dark:text-white">
                {completedOrder.shippingAddress?.fullName}
              </div>
              <div className="text-xs text-surface-500">
                {completedOrder.shippingAddress?.street}, {completedOrder.shippingAddress?.city},{' '}
                {completedOrder.shippingAddress?.state} {completedOrder.shippingAddress?.postalCode},{' '}
                {completedOrder.shippingAddress?.country}
              </div>
              <div className="text-xs text-surface-400 mt-0.5">
                Phone: {completedOrder.shippingAddress?.phone}
              </div>
            </div>
            <div className="sm:text-right">
              <div className="text-xs text-surface-500">
                {isCod ? 'Amount Due on Delivery' : 'Total Paid'}
              </div>
              <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                ${completedOrder.totalAmount?.toFixed(2)}
              </div>
              <div className="text-[11px] text-surface-400 mt-0.5">
                Mode: {formatPaymentModeLabel(completedOrder.paymentMethod)}
              </div>
            </div>
          </div>

          <div className="p-5 space-y-3">
            <div className="text-xs font-bold text-surface-400 uppercase tracking-wider">
              Partitioned Sub-Orders ({completedOrder.subOrders?.length || 1})
            </div>
            {completedOrder.subOrders?.map((so) => (
              <div
                key={so.subOrderId}
                className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-800/40 border border-surface-200/60 dark:border-surface-800 text-xs"
              >
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-brand-500" />
                  <span className="font-bold text-surface-900 dark:text-white">
                    {so.storeName}
                  </span>
                  <span className="text-surface-400 font-mono">({so.subOrderId})</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="brand" className="text-[10px] uppercase">
                    {so.status}
                  </Badge>
                  <span className="font-bold text-surface-900 dark:text-white">
                    ${so.subTotal?.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
          <Link to="/orders">
            <Button
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
              leftIcon={<Truck className="w-4 h-4" />}
            >
              Track in My Orders
            </Button>
          </Link>
          <Link to="/products">
            <Button
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
              leftIcon={<ShoppingBag className="w-4 h-4" />}
            >
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-surface-200 dark:border-surface-800 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-surface-900 dark:text-white flex items-center gap-3">
            <Lock className="w-7 h-7 text-brand-500" />
            Secure Multi-Vendor Checkout
          </h1>
          <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
            Select your shipping destination, choose a payment mode, and confirm your order.
          </p>
        </div>
        <Link
          to="/cart"
          className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Cart
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Main Checkout Steps */}
        <div className="lg:col-span-2 space-y-8">
          {/* STEP 1: Shipping Address */}
          <Card className="border border-surface-200 dark:border-surface-800">
            <CardHeader className="flex flex-row items-center justify-between border-b border-surface-100 dark:border-surface-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-brand-500 text-white font-bold text-xs flex items-center justify-center">
                  1
                </div>
                <CardTitle className="text-base font-bold text-surface-900 dark:text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-brand-500" />
                  Shipping Destination
                </CardTitle>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditingAddress(null);
                  setAddressModalOpen(true);
                }}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                Add New Address
              </Button>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {addresses.length === 0 ? (
                <div className="text-center py-6 bg-surface-50 dark:bg-surface-800/50 rounded-2xl border border-dashed border-surface-200 dark:border-surface-700 space-y-2">
                  <MapPin className="w-8 h-8 text-surface-400 mx-auto" />
                  <p className="text-sm text-surface-600 dark:text-surface-400">
                    No shipping addresses saved yet.
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setEditingAddress(null);
                      setAddressModalOpen(true);
                    }}
                  >
                    Enter Shipping Address
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map((addr) => {
                    const isSelected = selectedAddress?._id === addr._id;
                    return (
                      <div
                        key={addr._id}
                        onClick={() => setSelectedAddressId(addr._id)}
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative flex flex-col justify-between gap-3 ${
                          isSelected
                            ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/20 shadow-sm'
                            : 'border-surface-200 dark:border-surface-800 hover:border-surface-300 dark:hover:border-surface-700 bg-white dark:bg-surface-900'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5 gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-bold text-sm text-surface-900 dark:text-white truncate">
                                {addr.fullName}
                              </span>
                              <Badge variant="outline" className="text-[10px]">
                                {addr.label || 'Home'}
                              </Badge>
                            </div>
                            {addr.isDefault && (
                              <Badge variant="accent" className="text-[10px] shrink-0">
                                Default
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-surface-600 dark:text-surface-400">
                            {addr.street}
                          </p>
                          <p className="text-xs text-surface-600 dark:text-surface-400">
                            {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                          </p>
                          <p className="text-[11px] text-surface-400 mt-1">Phone: {addr.phone}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-surface-100 dark:border-surface-800 text-[11px]">
                          {!addr.isDefault ? (
                            <button
                              type="button"
                              onClick={(e) => handleSetDefaultAddress(e, addr._id)}
                              className="text-brand-600 dark:text-brand-400 hover:underline font-medium flex items-center gap-1"
                            >
                              <Star className="w-3 h-3" /> Set Default
                            </button>
                          ) : (
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                              Primary
                            </span>
                          )}
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingAddress(addr);
                                setAddressModalOpen(true);
                              }}
                              className="text-surface-500 hover:text-surface-900 dark:hover:text-white p-1"
                              title="Edit address"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteAddress(e, addr._id)}
                              className="text-surface-400 hover:text-rose-500 p-1"
                              title="Delete address"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* STEP 2: Payment Mode Selection & Details */}
          <Card className="border border-surface-200 dark:border-surface-800">
            <CardHeader className="border-b border-surface-100 dark:border-surface-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-brand-500 text-white font-bold text-xs flex items-center justify-center">
                  2
                </div>
                <CardTitle className="text-base font-bold text-surface-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-brand-500" />
                  Payment Mode
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-5 space-y-5">
              {/* Payment Method Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PAYMENT_MODES.map((mode) => {
                  const Icon = mode.icon;
                  const active = paymentMethod === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setPaymentMethod(mode.id)}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center gap-3 ${
                        active
                          ? 'border-brand-500 bg-brand-500/10 dark:bg-brand-950/30 shadow-sm'
                          : 'border-surface-200 dark:border-surface-800 hover:border-surface-300 dark:hover:border-surface-700 bg-white dark:bg-surface-900'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-brand-500 text-white'
                            : 'bg-surface-100 dark:bg-surface-800 text-surface-500'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-surface-900 dark:text-white">
                          {mode.label}
                        </div>
                        <div className="text-[11px] text-surface-500 dark:text-surface-400 truncate">
                          {mode.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Mode Details */}
              {paymentMethod === 'card' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center pt-2">
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
                        Cardholder Name *
                      </label>
                      <input
                        type="text"
                        value={cardData.cardName}
                        onChange={(e) => setCardData({ ...cardData, cardName: e.target.value })}
                        className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
                        placeholder="Name on card"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
                        Card Number *
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardData.cardNumber}
                        onChange={(e) =>
                          setCardData({ ...cardData, cardNumber: formatCardNumber(e.target.value) })
                        }
                        className="w-full font-mono bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
                        placeholder="4242 4242 4242 4242"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
                          Expiry (MM/YY) *
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={cardData.cardExpiry}
                          onChange={(e) =>
                            setCardData({ ...cardData, cardExpiry: formatExpiry(e.target.value) })
                          }
                          className="w-full font-mono bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
                          placeholder="12/28"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
                          CVC *
                        </label>
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          value={cardData.cardCvc}
                          onChange={(e) =>
                            setCardData({
                              ...cardData,
                              cardCvc: e.target.value.replace(/\D/g, '').slice(0, 4),
                            })
                          }
                          className="w-full font-mono bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
                          placeholder="888"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Live Card Preview */}
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-surface-900 via-surface-800 to-brand-950 text-white shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <Sparkles className="w-28 h-28" />
                    </div>
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-brand-400" />
                        <span className="font-black text-xs tracking-widest text-brand-400 uppercase">
                          GenCart Pay
                        </span>
                      </div>
                      <Badge variant="brand" className="text-[9px] bg-brand-500/30 text-brand-200">
                        {detectCardBrand(cardData.cardNumber.replace(/\D/g, ''))}
                      </Badge>
                    </div>
                    <div className="font-mono text-base sm:text-lg tracking-wider mb-5">
                      {cardData.cardNumber || '•••• •••• •••• ••••'}
                    </div>
                    <div className="flex justify-between text-xs text-surface-300">
                      <div>
                        <div className="text-[9px] uppercase tracking-wider text-surface-400">
                          Cardholder
                        </div>
                        <div className="font-medium text-white truncate max-w-[150px]">
                          {cardData.cardName || 'Your Name'}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[9px] uppercase tracking-wider text-surface-400">
                          Expires
                        </div>
                        <div className="font-medium text-white">{cardData.cardExpiry || 'MM/YY'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div className="space-y-3 p-4 rounded-2xl bg-surface-50 dark:bg-surface-800/40 border border-surface-200 dark:border-surface-800">
                  <div>
                    <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
                      Enter Your UPI ID *
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="username@okaxis"
                      className="w-full bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 rounded-xl px-3.5 py-2.5 text-sm text-surface-900 dark:text-white"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-surface-500">Quick suffixes:</span>
                    {['@okaxis', '@ybl', '@paytm', '@upi'].map((suffix) => (
                      <button
                        key={suffix}
                        type="button"
                        onClick={() => {
                          const base = (upiId.split('@')[0] || user?.name?.toLowerCase().replace(/\s+/g, '') || 'customer');
                          setUpiId(`${base}${suffix}`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 hover:border-brand-500 transition-colors"
                      >
                        {suffix}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {paymentMethod === 'netbanking' && (
                <div className="space-y-3 p-4 rounded-2xl bg-surface-50 dark:bg-surface-800/40 border border-surface-200 dark:border-surface-800">
                  <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300">
                    Choose Your Bank *
                  </label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 rounded-xl px-3.5 py-2.5 text-sm text-surface-900 dark:text-white"
                  >
                    {POPULAR_BANKS.map((bank) => (
                      <option key={bank} value={bank}>
                        {bank}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
                  <Banknote className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-sm mb-0.5">Cash on Delivery Selected</strong>
                    Pay <strong>${grandTotal.toFixed(2)}</strong> via cash or doorstep UPI scan when
                    your courier delivers your package. Payment status will mark as Paid upon delivery.
                  </div>
                </div>
              )}

              <div className="bg-surface-50 dark:bg-surface-800/40 p-3.5 rounded-xl border border-surface-200/60 dark:border-surface-800 text-xs text-surface-600 dark:text-surface-400 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-surface-900 dark:text-white">
                    Encrypted Sandbox Processing:
                  </strong>{' '}
                  No real bank or card charges are incurred during testing.
                </div>
              </div>
            </CardContent>
          </Card>

          {/* STEP 3: Multi-Vendor Partitioning Preview */}
          <Card className="border border-surface-200 dark:border-surface-800">
            <CardHeader className="border-b border-surface-100 dark:border-surface-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-brand-500 text-white font-bold text-xs flex items-center justify-center">
                  3
                </div>
                <CardTitle className="text-base font-bold text-surface-900 dark:text-white flex items-center gap-2">
                  <Store className="w-4 h-4 text-brand-500" />
                  Vendor Fulfillment Routing ({Object.keys(vendorGroups).length} Store
                  {Object.keys(vendorGroups).length > 1 ? 's' : ''})
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {Object.entries(vendorGroups).map(([vendorName, groupItems]) => (
                <div
                  key={vendorName}
                  className="p-4 rounded-xl border border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-800/20 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs border-b border-surface-200/60 dark:border-surface-800 pb-2">
                    <span className="font-bold text-surface-900 dark:text-white flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-brand-500" /> {vendorName}
                    </span>
                    <span className="text-surface-500">
                      {groupItems.reduce((acc, i) => acc + i.quantity, 0)} units
                    </span>
                  </div>
                  <div className="space-y-2">
                    {groupItems.map((item) => (
                      <div
                        key={item.product?._id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="text-surface-700 dark:text-surface-300 truncate max-w-xs">
                          {item.quantity}x {item.product?.title}
                        </span>
                        <span className="font-semibold text-surface-900 dark:text-white">
                          ${((item.product?.finalPrice || item.price) * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Order Summary & Place Order */}
        <div className="lg:sticky lg:top-24">
          <Card className="border border-surface-200 dark:border-surface-800 shadow-xl">
            <CardHeader className="border-b border-surface-100 dark:border-surface-800 pb-4">
              <CardTitle className="text-base font-black text-surface-900 dark:text-white">
                Payment Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-5 text-sm">
              <div className="flex justify-between text-surface-600 dark:text-surface-400">
                <span>Subtotal</span>
                <span className="font-medium text-surface-900 dark:text-white">
                  ${totalAmount.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-surface-600 dark:text-surface-400">
                <span>Shipping</span>
                {shippingCost === 0 ? (
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    FREE
                  </span>
                ) : (
                  <span className="font-medium text-surface-900 dark:text-white">
                    ${shippingCost.toFixed(2)}
                  </span>
                )}
              </div>

              <div className="flex justify-between text-surface-600 dark:text-surface-400">
                <span>Estimated Sales Tax (8%)</span>
                <span className="font-medium text-surface-900 dark:text-white">
                  ${estimatedTax.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-xs text-surface-500">
                <span>Payment Mode</span>
                <span className="font-semibold text-surface-900 dark:text-white">
                  {formatPaymentModeLabel(paymentMethod)}
                </span>
              </div>

              <div className="border-t border-surface-200 dark:border-surface-800 pt-4 flex justify-between items-baseline font-black text-surface-900 dark:text-white">
                <span className="text-base">Grand Total</span>
                <span className="text-2xl text-brand-600 dark:text-brand-400">
                  ${grandTotal.toFixed(2)}
                </span>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-full mt-4 font-black shadow-lg shadow-brand-500/25"
                disabled={isSubmitting || !selectedAddress || items.length === 0}
                isLoading={isSubmitting}
                onClick={handlePlaceOrder}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {paymentMethod === 'cod' ? 'Place COD Order' : 'Pay & Place Order'}
              </Button>

              <div className="pt-4 border-t border-surface-100 dark:border-surface-800 space-y-2 text-xs text-surface-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Atomic Stock Lock Guarantee</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-brand-500 shrink-0" />
                  <span>TLS End-to-End Checkout Encryption</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add / Edit Address Modal */}
      <AddressFormModal
        isOpen={addressModalOpen}
        onClose={() => {
          setAddressModalOpen(false);
          setEditingAddress(null);
        }}
        onSave={handleSaveAddress}
        initialAddress={editingAddress}
        defaultName={user?.name || ''}
        isSaving={savingAddress}
      />
    </div>
  );
}

export default Checkout;
