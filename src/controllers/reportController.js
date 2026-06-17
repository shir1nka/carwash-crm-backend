import { Order } from '../models/index.js';
import ExcelJS from 'exceljs';
import { t } from '../i18n/messages.js';

/**
 * Reports and Analytics Controller
 * Generates reports and analytics data
 */

export const getAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filters = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;

    const stats = await Order.getStats(filters);
    const performanceData = await Order.getEmployeePerformance(filters);

    res.json({
      summary: {
        totalOrders: parseInt(stats.total_orders) || 0,
        completedOrders: parseInt(stats.completed_orders) || 0,
        totalRevenue: parseFloat(stats.total_revenue) || 0,
        averageOrderValue: parseFloat(stats.avg_order_value) || 0,
      },
      performanceByEmployee: performanceData.map(emp => ({
        employeeId: emp.id,
        firstName: emp.first_name,
        lastName: emp.last_name,
        totalOrders: parseInt(emp.total_orders) || 0,
        completedOrders: parseInt(emp.completed_orders) || 0,
        revenue: parseFloat(emp.total_revenue) || 0,
      })),
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: t(req.lang, 'reports.failed'), errorCode: 'REPORTS_ANALYTICS_FAILED' });
  }
};

export const generateExcelReport = async (req, res) => {
  try {
    const { reportType, startDate, endDate } = req.query;

    // Validate report type
    const validReportTypes = ['daily', 'weekly', 'monthly'];
    if (!validReportTypes.includes(reportType)) {
      return res.status(400).json({ error: t(req.lang, 'reports.invalidType') || 'Invalid report type', errorCode: 'REPORT_INVALID_TYPE' });
    }

    // Calculate date range if not provided
    let start = startDate;
    let end = endDate;

    if (!start || !end) {
      const now = new Date();
      end = now.toISOString().split('T')[0];

      if (reportType === 'daily') {
        start = end;
      } else if (reportType === 'weekly') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        start = weekAgo.toISOString().split('T')[0];
      } else if (reportType === 'monthly') {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        start = monthAgo.toISOString().split('T')[0];
      }
    }

    // Fetch data for report
    const filters = { startDate: start, endDate: end };
    const stats = await Order.getStats(filters);
    const performanceData = await Order.getEmployeePerformance(filters);
    const orders = await Order.getAll(filters, 1000, 0);

    // Create workbook
    const workbook = new ExcelJS.Workbook();

    // Summary sheet
    const summarySheet = workbook.addWorksheet(req.lang === 'uz' ? 'Xulosa' : 'Сводка');
    summarySheet.columns = [
      { header: req.lang === 'uz' ? 'Ko‘rsatkich' : 'Показатель', key: 'metric', width: 25 },
      { header: req.lang === 'uz' ? 'Qiymat' : 'Значение', key: 'value', width: 15 },
    ];

    summarySheet.addRows([
      { metric: req.lang === 'uz' ? 'Hisobot turi' : 'Тип отчёта', value: reportType },
      { metric: req.lang === 'uz' ? 'Boshlanish' : 'Дата с', value: start },
      { metric: req.lang === 'uz' ? 'Tugash' : 'Дата по', value: end },
      { metric: req.lang === 'uz' ? 'Jami buyurtmalar' : 'Всего заказов', value: stats.total_orders || 0 },
      { metric: req.lang === 'uz' ? 'Bajarilgan' : 'Выполнено', value: stats.completed_orders || 0 },
      { metric: req.lang === 'uz' ? 'Jami daromad' : 'Выручка', value: `$${parseFloat(stats.total_revenue || 0).toFixed(2)}` },
      { metric: req.lang === 'uz' ? 'O‘rtacha чек' : 'Средний чек', value: `$${parseFloat(stats.avg_order_value || 0).toFixed(2)}` },
    ]);

    // Style summary sheet
    summarySheet.getRow(1).font = { bold: true, size: 12 };
    summarySheet.getRows(2, 7).forEach(row => {
      row.font = { size: 11 };
    });

    // Employee Performance sheet
    const perfSheet = workbook.addWorksheet(req.lang === 'uz' ? 'Xodimlar' : 'Сотрудники');
    perfSheet.columns = [
      { header: req.lang === 'uz' ? 'Xodim' : 'Сотрудник', key: 'name', width: 20 },
      { header: req.lang === 'uz' ? 'Jami buyurtmalar' : 'Всего заказов', key: 'totalOrders', width: 15 },
      { header: req.lang === 'uz' ? 'Bajarilgan' : 'Выполнено', key: 'completedOrders', width: 18 },
      { header: req.lang === 'uz' ? 'Daromad' : 'Выручка', key: 'revenue', width: 15 },
    ];

    perfSheet.addRows(
      performanceData.map(emp => ({
        name: `${emp.first_name} ${emp.last_name}`,
        totalOrders: emp.total_orders || 0,
        completedOrders: emp.completed_orders || 0,
        revenue: `$${parseFloat(emp.total_revenue || 0).toFixed(2)}`,
      }))
    );

    perfSheet.getRow(1).font = { bold: true, size: 11 };

    // Orders Detail sheet
    const ordersSheet = workbook.addWorksheet(req.lang === 'uz' ? 'Buyurtmalar' : 'Заказы');
    ordersSheet.columns = [
      { header: req.lang === 'uz' ? 'ID' : 'ID', key: 'id', width: 10 },
      { header: req.lang === 'uz' ? 'Avto turi' : 'Тип авто', key: 'carType', width: 15 },
      { header: req.lang === 'uz' ? 'Xizmat' : 'Услуга', key: 'serviceType', width: 15 },
      { header: req.lang === 'uz' ? 'Narx' : 'Цена', key: 'price', width: 12 },
      { header: req.lang === 'uz' ? 'Holat' : 'Статус', key: 'status', width: 12 },
      { header: req.lang === 'uz' ? 'Yaratilgan' : 'Создан', key: 'createdAt', width: 18 },
      { header: req.lang === 'uz' ? 'Bajarilgan' : 'Выполнен', key: 'completedAt', width: 18 },
    ];

    ordersSheet.addRows(
      orders.map(order => ({
        id: order.id,
        carType: order.car_type,
        serviceType: order.service_type,
        price: `$${parseFloat(order.price).toFixed(2)}`,
        status: order.status,
        createdAt: new Date(order.created_at).toLocaleString(),
        completedAt: order.completed_at ? new Date(order.completed_at).toLocaleString() : '-',
      }))
    );

    ordersSheet.getRow(1).font = { bold: true, size: 11 };

    // Generate buffer and send
    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="carwash-report-${reportType}-${Date.now()}.xlsx"`);
    res.send(buffer);
  } catch (error) {
    console.error('Generate Excel report error:', error);
    res.status(500).json({ error: t(req.lang, 'reports.failed'), errorCode: 'REPORT_GENERATE_FAILED' });
  }
};

export const getNotifications = async (req, res) => {
  try {
    const { Notification } = await import('../models/index.js');
    const notifications = await Notification.getUserNotifications(req.user.id);

    res.json({
      notifications: notifications.map(notif => ({
        id: notif.id,
        message: notif.message,
        isRead: notif.is_read,
        createdAt: notif.created_at,
      })),
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: t(req.lang, 'reports.notificationsFetchFailed') || t(req.lang, 'common.internalError'), errorCode: 'NOTIFICATIONS_FETCH_FAILED' });
  }
};

export const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const { Notification } = await import('../models/index.js');

    await Notification.markAsRead(id);

    res.json({ message: t(req.lang, 'reports.notificationMarkedRead') || 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification error:', error);
    res.status(500).json({ error: t(req.lang, 'reports.notificationMarkFailed') || t(req.lang, 'common.internalError'), errorCode: 'NOTIFICATION_MARK_FAILED' });
  }
};
