import nodemailer from 'nodemailer';
import logger from '../utils/logger.js';

let transporter = null;

async function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Development / test fallback transporter
    transporter = nodemailer.createTransport({
      streamTransport: true,
      newline: 'windows',
    });
  }

  return transporter;
}

export class EmailService {
  static async sendOrderConfirmation(order, customerEmail) {
    try {
      const mailer = await getTransporter();

      const itemsHtml = order.items
        .map(
          (item) => `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px 0;">
            <strong>${item.title}</strong><br/>
            <span style="color: #64748b; font-size: 12px;">Qty: ${item.quantity} × $${item.price.toFixed(2)}</span>
          </td>
          <td style="padding: 10px 0; text-align: right; font-weight: bold;">
            $${(item.price * item.quantity).toFixed(2)}
          </td>
        </tr>
      `
        )
        .join('');

      const emailHtml = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #0f172a; border: 1px solid #e2e8f0; border-radius: 16px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="color: #10b981; margin: 0; font-size: 24px;">GenCart Order Confirmation</h1>
            <p style="color: #64748b; font-size: 14px; margin-top: 4px;">Thank you for your order! Your purchase has been processed.</p>
          </div>

          <div style="background-color: #f8fafc; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
            <p style="margin: 0; font-size: 14px;"><strong>Order Number:</strong> <span style="font-family: monospace; color: #10b981;">${order.orderNumber}</span></p>
            <p style="margin: 4px 0 0; font-size: 14px;"><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
            <p style="margin: 4px 0 0; font-size: 14px;"><strong>Payment Mode:</strong> ${(order.paymentMethod || 'card').toUpperCase()} (${order.paymentStatus})</p>
            <p style="margin: 4px 0 0; font-size: 14px;"><strong>Shipping Address:</strong> ${order.shippingAddress.fullName}, ${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}, ${order.shippingAddress.country || 'United States'}</p>
          </div>

          <h3 style="font-size: 16px; margin-bottom: 8px;">Order Summary</h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px;">
            ${itemsHtml}
            <tr>
              <td style="padding: 12px 0; font-size: 16px; font-weight: bold;">Total Amount Paid</td>
              <td style="padding: 12px 0; font-size: 16px; font-weight: bold; text-align: right; color: #10b981;">
                $${order.totalAmount.toFixed(2)}
              </td>
            </tr>
          </table>

          <div style="font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 16px;">
            This order was split across ${order.subOrders.length} vendor store(s). Each vendor fulfills and dispatches their portion independently.
          </div>
        </div>
      `;

      const info = await mailer.sendMail({
        from: '"GenCart Marketplace" <orders@gencart.com>',
        to: customerEmail,
        subject: `Your GenCart Order Confirmation - ${order.orderNumber}`,
        html: emailHtml,
      });

      logger.info(`Order confirmation email processed for ${customerEmail} (Order: ${order.orderNumber})`);
      return info;
    } catch (error) {
      logger.warn(`Email delivery notice: ${error.message}`);
      return null;
    }
  }
}

export default EmailService;
