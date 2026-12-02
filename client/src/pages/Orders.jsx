import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  Store,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Star,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  XCircle,
  ShoppingBag,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../lib/api';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { Modal } from '../components/ui/Modal';

export function Orders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [expandedOrders, setExpandedOrders] = useState({});
  const [copiedTracking, setCopiedTracking] = useState('');

  // Write Review Modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewProduct, setReviewProduct] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: '',
    comment: '',
  });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Cancel Order Modal state
  const [cancelOrderTarget, setCancelOrderTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const url = statusFilter ? `/orders/my-orders?status=${statusFilter}` : '/orders/my-orders';
      const response = await api.get(url);
      const list = response.data.data || [];
      setOrders(list);

      // Auto-expand the first order
      if (list.length > 0) {
        setExpandedOrders({ [list[0]._id]: true });
      }
    } catch (err) {
      toast.error('Failed to load your order history', 'Network Error');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleExpand = (orderId) => {
    setExpandedOrders((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedTracking(text);
    toast.success('Tracking number copied to clipboard', 'Copied');
    setTimeout(() => setCopiedTracking(''), 2500);
  };

  const openReviewModal = (product) => {
    setReviewProduct(product);
    setReviewForm({ rating: 5, title: '', comment: '' });
    setReviewModalOpen(true);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!reviewProduct) return;

    setIsSubmittingReview(true);
    try {
      await api.post('/reviews', {
        productId: reviewProduct._id,
        rating: reviewForm.rating,
        title: reviewForm.title,
        comment: reviewForm.comment,
      });

      toast.success('Your verified review was submitted successfully!', 'Review Published');
      setReviewModalOpen(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not submit review',
        'Review Submission Failed'
      );
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleCancelOrder = async (e) => {
    e.preventDefault();
    if (!cancelOrderTarget) return;
    setIsCancelling(true);
    try {
      await api.post(`/orders/${cancelOrderTarget._id}/cancel`, {
        reason: cancelReason.trim() || 'Cancelled by customer',
      });
      toast.success(
        `Order ${cancelOrderTarget.orderNumber} cancelled and inventory restored.`,
        'Order Cancelled'
      );
      setCancelOrderTarget(null);
      setCancelReason('');
      await fetchOrders();
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not cancel order',
        'Cancellation Failed'
      );
    } finally {
      setIsCancelling(false);
    }
  };

  const formatPaymentMode = (order) => {
    const method = order.paymentMethod || order.payment?.paymentMethod || 'card';
    switch (method) {
      case 'cod':
        return 'Cash on Delivery';
      case 'upi':
        return 'UPI';
      case 'netbanking':
        return 'Net Banking';
      case 'wallet':
        return 'Wallet';
      default:
        return 'Card';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'delivered':
        return <Badge variant="success">Delivered</Badge>;
      case 'shipped':
        return <Badge variant="brand">Shipped</Badge>;
      case 'partially_shipped':
        return <Badge variant="brand">Partially Shipped</Badge>;
      case 'confirmed':
        return <Badge variant="accent">Confirmed</Badge>;
      case 'cancelled':
        return <Badge variant="danger">Cancelled</Badge>;
      default:
        return <Badge variant="default">Placed</Badge>;
    }
  };

  const statusSteps = ['placed', 'confirmed', 'shipped', 'delivered'];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-5">
        <div>
          <h1 className="text-3xl font-black text-surface-900 dark:text-white flex items-center gap-3">
            <Package className="w-8 h-8 text-brand-500" />
            My Orders
          </h1>
          <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
            Track multi-vendor fulfillment, view carrier details, and post verified purchaser reviews.
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0">
          {[
            { label: 'All', value: '' },
            { label: 'Placed', value: 'placed' },
            { label: 'Confirmed', value: 'confirmed' },
            { label: 'Shipped', value: 'shipped' },
            { label: 'Delivered', value: 'delivered' },
            { label: 'Cancelled', value: 'cancelled' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                statusFilter === tab.value
                  ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/20'
                  : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-surface-50/50 dark:bg-surface-900/30 rounded-3xl border border-dashed border-surface-200 dark:border-surface-800 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mx-auto text-surface-400">
            <Package className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-surface-900 dark:text-white">No orders found</h3>
            <p className="text-surface-500 text-sm mt-1">
              {statusFilter
                ? `You don't have any orders with status "${statusFilter}".`
                : 'You have not placed any orders yet.'}
            </p>
          </div>
          <Link to="/products" className="inline-block pt-2">
            <Button variant="primary" leftIcon={<ShoppingBag className="w-4 h-4" />}>
              Explore Marketplace
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const isExpanded = expandedOrders[order._id];
            return (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 rounded-3xl overflow-hidden shadow-sm"
              >
                {/* Order Summary Bar */}
                <div className="p-5 sm:p-6 bg-surface-50/60 dark:bg-surface-800/30 border-b border-surface-100 dark:border-surface-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                    <div>
                      <div className="text-surface-400 font-medium">Order Reference</div>
                      <div className="font-mono font-bold text-sm text-surface-900 dark:text-white">
                        {order.orderNumber}
                      </div>
                    </div>
                    <div>
                      <div className="text-surface-400 font-medium">Order Date</div>
                      <div className="font-semibold text-surface-900 dark:text-white">
                        {new Date(order.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                    <div>
                      <div className="text-surface-400 font-medium">Total Amount</div>
                      <div className="font-black text-sm text-brand-600 dark:text-brand-400">
                        ${order.totalAmount?.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div className="text-surface-400 font-medium">Payment Mode & Status</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="font-semibold text-surface-700 dark:text-surface-200">
                          {formatPaymentMode(order)}
                        </span>
                        <Badge
                          variant={
                            order.paymentStatus === 'paid'
                              ? 'success'
                              : order.paymentStatus === 'refunded'
                              ? 'warning'
                              : 'default'
                          }
                          className="text-[10px] uppercase"
                        >
                          {order.paymentStatus}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {['placed', 'confirmed'].includes(order.overallStatus) && (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => {
                          setCancelOrderTarget(order);
                          setCancelReason('');
                        }}
                        className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        leftIcon={<XCircle className="w-3.5 h-3.5" />}
                      >
                        Cancel Order
                      </Button>
                    )}
                    {getStatusBadge(order.overallStatus)}
                    <button
                      type="button"
                      onClick={() => toggleExpand(order._id)}
                      className="p-1.5 rounded-xl border border-surface-200 dark:border-surface-700 hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-600 dark:text-surface-300 transition-colors"
                      title={isExpanded ? 'Collapse' : 'Expand Details'}
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Sub-Orders Partitioned by Vendor */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="divide-y divide-surface-100 dark:divide-surface-800"
                    >
                      {order.subOrders?.map((subOrder) => {
                        const currentStepIdx = statusSteps.indexOf(subOrder.status);

                        return (
                          <div key={subOrder.subOrderId} className="p-5 sm:p-6 space-y-5">
                            {/* Sub-Order Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-50 dark:bg-surface-800/40 p-4 rounded-2xl border border-surface-200/60 dark:border-surface-800">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
                                  <Store className="w-5 h-5" />
                                </div>
                                <div>
                                  <div className="font-black text-sm text-surface-900 dark:text-white flex items-center gap-2">
                                    {subOrder.storeName}
                                    <Badge variant="brand" className="text-[10px]">
                                      {subOrder.subOrderId}
                                    </Badge>
                                  </div>
                                  <div className="text-xs text-surface-500 mt-0.5">
                                    Vendor Fulfillment Subtotal:{' '}
                                    <strong className="text-surface-900 dark:text-white">
                                      ${subOrder.subTotal?.toFixed(2)}
                                    </strong>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 self-end sm:self-auto">
                                {subOrder.trackingNumber && (
                                  <div className="flex items-center gap-1.5 bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 px-2.5 py-1 rounded-xl text-xs">
                                    <Truck className="w-3.5 h-3.5 text-brand-500" />
                                    <span className="font-mono text-surface-700 dark:text-surface-300">
                                      {subOrder.trackingNumber}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => copyToClipboard(subOrder.trackingNumber)}
                                      className="text-surface-400 hover:text-surface-900 dark:hover:text-white ml-1"
                                      title="Copy tracking number"
                                    >
                                      {copiedTracking === subOrder.trackingNumber ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  </div>
                                )}
                                {getStatusBadge(subOrder.status)}
                              </div>
                            </div>

                            {/* Status Timeline */}
                            {['cancelled', 'refunded'].includes(subOrder.status) ? (
                              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-700 dark:text-rose-300">
                                <XCircle className="w-4 h-4 shrink-0" />
                                <span>
                                  This shipment was <strong className="capitalize">{subOrder.status}</strong>.
                                </span>
                              </div>
                            ) : (
                              <div className="py-2 px-2">
                                <div className="grid grid-cols-4 gap-2 relative">
                                  {statusSteps.map((step, idx) => {
                                    const isDone = currentStepIdx >= idx;
                                    const isCurrent = currentStepIdx === idx;

                                    return (
                                      <div key={step} className="flex flex-col items-center text-center">
                                        <div
                                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all mb-1 ${
                                            isDone
                                              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                                              : 'bg-surface-100 dark:bg-surface-800 text-surface-400 border border-surface-200 dark:border-surface-700'
                                          }`}
                                        >
                                          {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                                        </div>
                                        <span
                                          className={`text-[11px] capitalize font-medium ${
                                            isCurrent
                                              ? 'text-brand-600 dark:text-brand-400 font-bold'
                                              : isDone
                                              ? 'text-surface-900 dark:text-white'
                                              : 'text-surface-400'
                                          }`}
                                        >
                                          {step}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {/* Sub-order Items List */}
                            <div className="space-y-3 pt-2">
                              {subOrder.items?.map((item) => {
                                const prod = item.product || {};
                                return (
                                  <div
                                    key={prod._id || item._id}
                                    className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-surface-50/50 dark:bg-surface-800/20 border border-surface-100 dark:border-surface-800"
                                  >
                                    <div className="flex items-center gap-3">
                                      {item.image ? (
                                        <img
                                          src={item.image}
                                          alt={item.title}
                                          className="w-14 h-14 rounded-xl object-cover bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700"
                                        />
                                      ) : (
                                        <div className="w-14 h-14 rounded-xl bg-surface-200 dark:bg-surface-800 flex items-center justify-center text-surface-400">
                                          <ShoppingBag className="w-6 h-6" />
                                        </div>
                                      )}
                                      <div>
                                        <Link
                                          to={`/products/${prod.slug || prod._id || item.product}`}
                                          className="font-bold text-xs sm:text-sm text-surface-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400 transition-colors line-clamp-1"
                                        >
                                          {item.title}
                                        </Link>
                                        <div className="text-xs text-surface-500 mt-0.5">
                                          Qty: {item.quantity} × ${item.price?.toFixed(2)}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                      <div className="text-right">
                                        <div className="font-black text-sm text-surface-900 dark:text-white">
                                          ${(item.price * item.quantity).toFixed(2)}
                                        </div>
                                      </div>

                                      {/* Write Review Button */}
                                      {order.paymentStatus === 'paid' && (
                                        <Button
                                          variant="secondary"
                                          size="xs"
                                          onClick={() => openReviewModal(prod._id ? prod : { _id: item.product, title: item.title })}
                                          leftIcon={<Star className="w-3.5 h-3.5 text-amber-500" />}
                                        >
                                          Review
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}

                      {/* Shipping Address Footer */}
                      <div className="p-4 sm:p-5 bg-surface-50/40 dark:bg-surface-900/50 flex flex-wrap items-center justify-between gap-3 text-xs text-surface-600 dark:text-surface-400">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-brand-500 shrink-0" />
                          <span>
                            Delivering to:{' '}
                            <strong className="text-surface-900 dark:text-white">
                              {order.shippingAddress?.fullName}
                            </strong>
                            , {order.shippingAddress?.street}, {order.shippingAddress?.city},{' '}
                            {order.shippingAddress?.state} {order.shippingAddress?.postalCode}
                            {order.shippingAddress?.country ? `, ${order.shippingAddress.country}` : ''}
                          </span>
                        </div>
                        {order.shippingAddress?.phone && (
                          <span className="text-surface-400">Phone: {order.shippingAddress.phone}</span>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      <Modal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title="Write a Verified Purchaser Review"
      >
        {reviewProduct && (
          <form onSubmit={submitReview} className="space-y-4 pt-2">
            <div className="p-3 bg-surface-50 dark:bg-surface-800/40 rounded-xl border border-surface-200 dark:border-surface-700 text-xs text-surface-600 dark:text-surface-300">
              Reviewing: <strong className="text-surface-900 dark:text-white">{reviewProduct.title}</strong>
            </div>

            <div>
              <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1.5">
                Overall Star Rating *
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                    className="p-1 text-surface-300 hover:text-amber-400 focus:outline-none transition-colors"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        reviewForm.rating >= star
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-surface-300 dark:text-surface-700'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-bold text-surface-700 dark:text-surface-300 ml-2">
                  {reviewForm.rating} of 5 Stars
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
                Headline / Title *
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={reviewForm.title}
                onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
                placeholder="e.g. Excellent build quality, exceeded expectations!"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
                Detailed Review *
              </label>
              <textarea
                required
                rows={4}
                maxLength={1500}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
                placeholder="Share your experience with performance, quality, setup, and vendor service..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setReviewModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={isSubmittingReview}
              >
                Submit Review
              </Button>
            </div>
          </form>
        )}
      </Modal>
      {/* Cancel Order Modal */}
      <Modal
        isOpen={Boolean(cancelOrderTarget)}
        onClose={() => setCancelOrderTarget(null)}
        title="Cancel Order"
      >
        {cancelOrderTarget && (
          <form onSubmit={handleCancelOrder} className="space-y-4 pt-2">
            <div className="p-3 bg-rose-50 dark:bg-rose-950/30 rounded-xl border border-rose-200 dark:border-rose-900/50 text-xs text-rose-700 dark:text-rose-300">
              Cancel order <strong className="font-mono">{cancelOrderTarget.orderNumber}</strong>?
              Reserved stock will be restored immediately
              {cancelOrderTarget.paymentStatus === 'paid' ? ' and your payment will be refunded.' : '.'}
            </div>
            <div>
              <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
                Reason for Cancellation (optional)
              </label>
              <textarea
                rows={3}
                maxLength={500}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
                placeholder="e.g. Ordered wrong item or changing delivery address"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setCancelOrderTarget(null)}>
                Keep Order
              </Button>
              <Button type="submit" variant="danger" isLoading={isCancelling}>
                Confirm Cancellation
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export default Orders;
