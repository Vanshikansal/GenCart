import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import VendorProfile from '../models/VendorProfile.js';
import Review from '../models/Review.js';
import Interaction from '../models/Interaction.js';
import logger from '../utils/logger.js';

/**
 * Resolves date filters from preset range or custom ISO boundaries
 */
export function resolveDateRange(range = '30d', startDate, endDate) {
  const end = endDate ? new Date(endDate) : new Date();
  let start = new Date();

  if (startDate) {
    start = new Date(startDate);
  } else {
    switch (range) {
      case '7d':
        start.setDate(end.getDate() - 7);
        break;
      case '30d':
        start.setDate(end.getDate() - 30);
        break;
      case '90d':
        start.setDate(end.getDate() - 90);
        break;
      case '1y':
        start.setFullYear(end.getFullYear() - 1);
        break;
      case 'all':
        start = new Date(0);
        break;
      default:
        start.setDate(end.getDate() - 30);
    }
  }

  return { start, end, range };
}

/**
 * Formats a date format token for MongoDB $dateToString
 */
function getDateFormat(interval = 'day') {
  switch (interval) {
    case 'week':
      return '%Y-W%V';
    case 'month':
      return '%Y-%m';
    case 'day':
    default:
      return '%Y-%m-%d';
  }
}

export class AnalyticsService {
  /**
   * Vendor Dashboard Analytics
   */
  async getVendorAnalytics(vendorUserId, options = {}) {
    const vendorObjId = new mongoose.Types.ObjectId(vendorUserId.toString());
    const { start, end, range } = resolveDateRange(
      options.range,
      options.startDate,
      options.endDate
    );
    const interval = options.interval || 'day';
    const dateFormat = getDateFormat(interval);

    // 1. Fetch vendor's products to scope interactions & low-stock
    const vendorProducts = await Product.find({ vendor: vendorObjId })
      .select('_id title price stock lowStockThreshold status ratings images category brand')
      .lean();

    const vendorProductIds = vendorProducts.map((p) => p._id);
    const lowStockItems = vendorProducts.filter(
      (p) => p.status === 'active' && p.stock <= (p.lowStockThreshold || 5)
    );

    // 2. Aggregate Overall Vendor KPIs
    const kpiAggregation = await Order.aggregate([
      {
        $match: {
          'subOrders.vendor': vendorObjId,
          createdAt: { $gte: start, $lte: end },
        },
      },
      { $unwind: '$subOrders' },
      {
        $match: {
          'subOrders.vendor': vendorObjId,
          'subOrders.status': { $nin: ['cancelled', 'refunded'] },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$subOrders.subTotal' },
          totalOrders: { $sum: 1 },
          totalUnits: {
            $sum: {
              $reduce: {
                input: '$subOrders.items',
                initialValue: 0,
                in: { $add: ['$$value', '$$this.quantity'] },
              },
            },
          },
        },
      },
    ]);

    const kpi = kpiAggregation[0] || { totalRevenue: 0, totalOrders: 0, totalUnits: 0 };
    const revenue = Math.round(kpi.totalRevenue * 100) / 100;
    const ordersCount = kpi.totalOrders;
    const unitsSold = kpi.totalUnits;
    const aov = ordersCount > 0 ? Math.round((revenue / ordersCount) * 100) / 100 : 0;

    // 3. Sales Over Time (Timeseries by interval)
    const salesOverTime = await Order.aggregate([
      {
        $match: {
          'subOrders.vendor': vendorObjId,
          createdAt: { $gte: start, $lte: end },
        },
      },
      { $unwind: '$subOrders' },
      {
        $match: {
          'subOrders.vendor': vendorObjId,
          'subOrders.status': { $nin: ['cancelled', 'refunded'] },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
          revenue: { $sum: '$subOrders.subTotal' },
          orders: { $sum: 1 },
          units: {
            $sum: {
              $reduce: {
                input: '$subOrders.items',
                initialValue: 0,
                in: { $add: ['$$value', '$$this.quantity'] },
              },
            },
          },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: '$_id',
          revenue: { $round: ['$revenue', 2] },
          orders: 1,
          units: 1,
        },
      },
    ]);

    // 4. Top Selling Products (by revenue & units)
    const topProducts = await Order.aggregate([
      {
        $match: {
          'subOrders.vendor': vendorObjId,
          createdAt: { $gte: start, $lte: end },
        },
      },
      { $unwind: '$subOrders' },
      {
        $match: {
          'subOrders.vendor': vendorObjId,
          'subOrders.status': { $nin: ['cancelled', 'refunded'] },
        },
      },
      { $unwind: '$subOrders.items' },
      {
        $group: {
          _id: '$subOrders.items.product',
          title: { $first: '$subOrders.items.title' },
          image: { $first: '$subOrders.items.image' },
          price: { $first: '$subOrders.items.price' },
          unitsSold: { $sum: '$subOrders.items.quantity' },
          revenue: {
            $sum: { $multiply: ['$subOrders.items.price', '$subOrders.items.quantity'] },
          },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 6 },
      {
        $project: {
          _id: 0,
          productId: '$_id',
          title: 1,
          image: 1,
          price: 1,
          unitsSold: 1,
          revenue: { $round: ['$revenue', 2] },
        },
      },
    ]);

    // 5. Customer Engagement Funnel from Interaction Model
    const engagementAggregation = await Interaction.aggregate([
      {
        $match: {
          product: { $in: vendorProductIds },
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 },
        },
      },
    ]);

    const eventCounts = {
      view: 0,
      click: 0,
      add_to_cart: 0,
      wishlist: 0,
      purchase: 0,
    };
    engagementAggregation.forEach((item) => {
      if (item._id && eventCounts[item._id] !== undefined) {
        eventCounts[item._id] = item.count;
      }
    });

    const views = eventCounts.view || 1; // avoid divide by zero
    const carts = eventCounts.add_to_cart || 0;
    const purchases = eventCounts.purchase || unitsSold || 0;

    const conversionRate = Math.round((purchases / views) * 1000) / 10;
    const cartToViewRate = Math.round((carts / views) * 1000) / 10;
    const purchaseToCartRate = carts > 0 ? Math.round((purchases / carts) * 1000) / 10 : 0;

    const funnel = [
      { stage: 'Product Views', count: eventCounts.view, percentage: 100 },
      { stage: 'Card Clicks', count: eventCounts.click, percentage: Math.min(100, Math.round((eventCounts.click / views) * 100)) },
      { stage: 'Added to Cart', count: carts, percentage: Math.min(100, cartToViewRate) },
      { stage: 'Purchased Orders', count: purchases, percentage: Math.min(100, conversionRate) },
    ];

    // 6. Sub-orders by status breakdown
    const orderStatusBreakdown = await Order.aggregate([
      {
        $match: {
          'subOrders.vendor': vendorObjId,
          createdAt: { $gte: start, $lte: end },
        },
      },
      { $unwind: '$subOrders' },
      { $match: { 'subOrders.vendor': vendorObjId } },
      {
        $group: {
          _id: '$subOrders.status',
          count: { $sum: 1 },
          amount: { $sum: '$subOrders.subTotal' },
        },
      },
      {
        $project: {
          _id: 0,
          status: '$_id',
          count: 1,
          amount: { $round: ['$amount', 2] },
        },
      },
    ]);

    return {
      range,
      startDate: start,
      endDate: end,
      kpis: {
        revenue,
        ordersCount,
        unitsSold,
        averageOrderValue: aov,
        conversionRate,
        lowStockCount: lowStockItems.length,
        totalCatalogItems: vendorProducts.length,
      },
      salesOverTime,
      topProducts,
      funnel,
      orderStatusBreakdown,
      lowStockProducts: lowStockItems.slice(0, 8),
      engagement: eventCounts,
    };
  }

  /**
   * Admin Platform Analytics
   */
  async getAdminAnalytics(options = {}) {
    const { start, end, range } = resolveDateRange(
      options.range,
      options.startDate,
      options.endDate
    );
    const interval = options.interval || 'day';
    const dateFormat = getDateFormat(interval);

    // 1. Platform GMV & Order KPIs
    const orderKpiAggregation = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          overallStatus: { $nin: ['cancelled', 'refunded'] },
        },
      },
      {
        $group: {
          _id: null,
          totalGMV: { $sum: '$totalAmount' },
          totalOrders: { $sum: 1 },
          completedOrders: {
            $sum: {
              $cond: [{ $in: ['$overallStatus', ['shipped', 'delivered', 'confirmed']] }, 1, 0],
            },
          },
        },
      },
    ]);

    const orderKpis = orderKpiAggregation[0] || {
      totalGMV: 0,
      totalOrders: 0,
      completedOrders: 0,
    };
    const platformGMV = Math.round(orderKpis.totalGMV * 100) / 100;
    const totalOrders = orderKpis.totalOrders;
    const aov = totalOrders > 0 ? Math.round((platformGMV / totalOrders) * 100) / 100 : 0;

    // 2. User & Vendor Account Counts
    const [userCounts, activeVendorsCount, totalProductsCount] = await Promise.all([
      User.aggregate([
        {
          $group: {
            _id: '$role',
            activeCount: {
              $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] },
            },
            total: { $sum: 1 },
          },
        },
      ]),
      VendorProfile.countDocuments({ status: 'approved' }),
      Product.countDocuments({ status: 'active' }),
    ]);

    const userStats = { customer: 0, vendor: 0, admin: 0, total: 0 };
    userCounts.forEach((u) => {
      if (u._id && userStats[u._id] !== undefined) {
        userStats[u._id] = u.activeCount;
        userStats.total += u.total;
      }
    });

    // 3. Orders Breakdown by Status (for Pie / Donut Chart)
    const ordersByStatus = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: '$overallStatus',
          count: { $sum: 1 },
          gmv: { $sum: '$totalAmount' },
        },
      },
      {
        $project: {
          _id: 0,
          status: '$_id',
          count: 1,
          gmv: { $round: ['$gmv', 2] },
        },
      },
    ]);

    // 4. Sales / GMV Over Time (Line / Area Chart)
    const gmvOverTime = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          overallStatus: { $nin: ['cancelled', 'refunded'] },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
          gmv: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: '$_id',
          gmv: { $round: ['$gmv', 2] },
          orders: 1,
        },
      },
    ]);

    // 5. Top Vendors by Volume & GMV
    const topVendors = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          overallStatus: { $nin: ['cancelled', 'refunded'] },
        },
      },
      { $unwind: '$subOrders' },
      {
        $group: {
          _id: '$subOrders.vendor',
          storeName: { $first: '$subOrders.storeName' },
          gmv: { $sum: '$subOrders.subTotal' },
          ordersCount: { $sum: 1 },
        },
      },
      { $sort: { gmv: -1 } },
      { $limit: 5 },
      {
        $project: {
          _id: 0,
          vendorId: '$_id',
          storeName: 1,
          gmv: { $round: ['$gmv', 2] },
          ordersCount: 1,
        },
      },
    ]);

    // 6. Top Categories by Sales Volume
    const topCategories = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          overallStatus: { $nin: ['cancelled', 'refunded'] },
        },
      },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'productDoc',
        },
      },
      { $unwind: { path: '$productDoc', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'categories',
          localField: 'productDoc.category',
          foreignField: '_id',
          as: 'categoryDoc',
        },
      },
      { $unwind: { path: '$categoryDoc', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$categoryDoc.name',
          gmv: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          unitsSold: { $sum: '$items.quantity' },
        },
      },
      { $match: { _id: { $ne: null } } },
      { $sort: { gmv: -1 } },
      { $limit: 6 },
      {
        $project: {
          _id: 0,
          categoryName: '$_id',
          gmv: { $round: ['$gmv', 2] },
          unitsSold: 1,
        },
      },
    ]);

    // 7. User Growth Over Time
    const userGrowth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
          newUsers: { $sum: 1 },
          newCustomers: { $sum: { $cond: [{ $eq: ['$role', 'customer'] }, 1, 0] } },
          newVendors: { $sum: { $cond: [{ $eq: ['$role', 'vendor'] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: '$_id',
          newUsers: 1,
          newCustomers: 1,
          newVendors: 1,
        },
      },
    ]);

    // 8. Recent Platform Activity
    const [recentOrders, recentVendors, recentReviews] = await Promise.all([
      Order.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('customer', 'name email')
        .select('orderNumber totalAmount overallStatus paymentStatus createdAt customer')
        .lean(),
      VendorProfile.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('storeName slug status createdAt')
        .lean(),
      Review.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('product', 'title slug')
        .populate('customer', 'name')
        .select('rating title comment createdAt product customer')
        .lean(),
    ]);

    return {
      range,
      startDate: start,
      endDate: end,
      kpis: {
        platformGMV,
        totalOrders,
        completedOrders: orderKpis.completedOrders,
        averageOrderValue: aov,
        activeUsersCount: userStats.total,
        activeCustomersCount: userStats.customer,
        activeVendorsCount,
        totalProductsCount,
      },
      ordersByStatus,
      gmvOverTime,
      topVendors,
      topCategories,
      userGrowth,
      recentActivity: {
        orders: recentOrders,
        vendors: recentVendors,
        reviews: recentReviews,
      },
    };
  }

  /**
   * Generates CSV report for vendor sales
   */
  async exportVendorReportCSV(vendorUserId, options = {}) {
    const vendorObjId = new mongoose.Types.ObjectId(vendorUserId.toString());
    const { start, end } = resolveDateRange(options.range, options.startDate, options.endDate);

    const orders = await Order.find({
      'subOrders.vendor': vendorObjId,
      createdAt: { $gte: start, $lte: end },
    })
      .sort({ createdAt: -1 })
      .populate('customer', 'name email')
      .lean();

    const headers = [
      'Order Number',
      'Date',
      'SubOrder ID',
      'Customer Name',
      'Customer Email',
      'Items Count',
      'Units Sold',
      'Subtotal ($)',
      'Status',
      'Tracking Number',
    ];

    const rows = [];
    orders.forEach((order) => {
      const sub = order.subOrders.find(
        (s) => s.vendor?.toString() === vendorUserId.toString()
      );
      if (sub) {
        const units = sub.items.reduce((acc, i) => acc + i.quantity, 0);
        rows.push([
          `"${order.orderNumber}"`,
          `"${new Date(order.createdAt).toISOString()}"`,
          `"${sub.subOrderId}"`,
          `"${order.customer?.name || 'Customer'}"`,
          `"${order.customer?.email || 'N/A'}"`,
          sub.items.length,
          units,
          sub.subTotal.toFixed(2),
          `"${sub.status}"`,
          `"${sub.trackingNumber || ''}"`,
        ]);
      }
    });

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    return csvContent;
  }

  /**
   * Generates CSV report for platform admin
   */
  async exportAdminReportCSV(options = {}) {
    const { start, end } = resolveDateRange(options.range, options.startDate, options.endDate);

    const orders = await Order.find({
      createdAt: { $gte: start, $lte: end },
    })
      .sort({ createdAt: -1 })
      .populate('customer', 'name email')
      .lean();

    const headers = [
      'Order Number',
      'Date',
      'Customer Name',
      'Customer Email',
      'Total Amount ($)',
      'Overall Status',
      'Payment Status',
      'SubOrders Count',
      'Vendors Involved',
    ];

    const rows = orders.map((order) => {
      const vendorNames = order.subOrders.map((s) => s.storeName).join('; ');
      return [
        `"${order.orderNumber}"`,
        `"${new Date(order.createdAt).toISOString()}"`,
        `"${order.customer?.name || 'Customer'}"`,
        `"${order.customer?.email || 'N/A'}"`,
        order.totalAmount.toFixed(2),
        `"${order.overallStatus}"`,
        `"${order.paymentStatus}"`,
        order.subOrders.length,
        `"${vendorNames}"`,
      ];
    });

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    return csvContent;
  }
}

export const analyticsService = new AnalyticsService();
export default analyticsService;
