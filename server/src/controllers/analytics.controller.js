import analyticsService from '../services/analytics.service.js';
import ApiResponse from '../utils/ApiResponse.js';

export async function getVendorAnalytics(req, res, next) {
  try {
    const vendorUserId = req.user._id;
    const analytics = await analyticsService.getVendorAnalytics(vendorUserId, req.query);
    return ApiResponse.success(res, analytics, 'Vendor analytics fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function getAdminAnalytics(req, res, next) {
  try {
    const analytics = await analyticsService.getAdminAnalytics(req.query);
    return ApiResponse.success(res, analytics, 'Admin platform analytics fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function exportVendorReportCSV(req, res, next) {
  try {
    const vendorUserId = req.user._id;
    const csvData = await analyticsService.exportVendorReportCSV(vendorUserId, req.query);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="gencart-vendor-sales-${Date.now()}.csv"`
    );
    return res.status(200).send(csvData);
  } catch (error) {
    next(error);
  }
}

export async function exportAdminReportCSV(req, res, next) {
  try {
    const csvData = await analyticsService.exportAdminReportCSV(req.query);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="gencart-platform-report-${Date.now()}.csv"`
    );
    return res.status(200).send(csvData);
  } catch (error) {
    next(error);
  }
}
