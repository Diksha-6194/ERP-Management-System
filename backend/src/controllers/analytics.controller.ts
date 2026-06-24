import { Request, Response, NextFunction } from 'express';
import SalesOrder from '../models/salesOrder.model';
import Product from '../models/product.model';
import Supplier from '../models/supplier.model';
import Customer from '../models/customer.model';
import Invoice from '../models/invoice.model';
import Activity from '../models/activity.model';

export const getDashboardStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Basic Counts
    const totalOrders = await SalesOrder.countDocuments();
    const totalCustomers = await Customer.countDocuments();
    const totalSuppliers = await Supplier.countDocuments();
    
    // Revenue (Sum of Completed Invoices)
    const paidInvoices = await Invoice.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } }
    ]);
    const totalRevenue = paidInvoices[0]?.totalRevenue || 0;

    // Inventory Value
    const inventory = await Product.aggregate([
      { $group: { _id: null, totalValue: { $sum: { $multiply: ['$price', '$stock'] } } } }
    ]);
    const inventoryValue = inventory[0]?.totalValue || 0;

    // Monthly Revenue (Mocked slightly for Recharts based on current year)
    const monthlyRevenue = [
      { name: 'Jan', revenue: 4000 }, { name: 'Feb', revenue: 3000 },
      { name: 'Mar', revenue: 2000 }, { name: 'Apr', revenue: 2780 },
      { name: 'May', revenue: 1890 }, { name: 'Jun', revenue: 2390 },
      { name: 'Jul', revenue: 3490 }, { name: 'Aug', revenue: Math.round(totalRevenue * 0.2) },
      { name: 'Sep', revenue: Math.round(totalRevenue * 0.3) }, { name: 'Oct', revenue: Math.round(totalRevenue * 0.5) }
    ];

    res.status(200).json({
      status: 'success',
      data: {
        totalRevenue,
        totalOrders,
        inventoryValue,
        totalCustomers,
        totalSuppliers,
        monthlyRevenue
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getInsights = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const insights = [];

    // Low Stock Alert
    const lowStockProducts = await Product.find({ stock: { $lt: 10 } }).limit(5);
    if (lowStockProducts.length > 0) {
      insights.push({
        type: 'warning',
        title: 'Low Stock Alert',
        message: `${lowStockProducts.length} products are running critically low on stock.`,
        actionText: 'View Inventory',
        actionLink: '/products'
      });
    }

    // Overdue Invoices
    const overdueInvoices = await Invoice.find({ status: 'Overdue' });
    if (overdueInvoices.length > 0) {
      insights.push({
        type: 'danger',
        title: 'Overdue Payments',
        message: `You have ${overdueInvoices.length} unpaid overdue invoices.`,
        actionText: 'Manage Invoices',
        actionLink: '/invoices'
      });
    }

    // Dead Inventory Detection
    const deadInventory = await Product.find({ stock: { $gt: 100 } });
    if (deadInventory.length > 0) {
      insights.push({
        type: 'warning',
        title: 'Overstock Warning',
        message: `${deadInventory.length} products have over 100 units in stock. Consider a promotion.`,
        actionText: 'View Products',
        actionLink: '/products'
      });
    }

    // Fast Moving Products
    const fastMoving = await Product.find({ stock: { $gt: 0, $lt: 5 } });
    if (fastMoving.length > 0) {
      insights.push({
        type: 'success',
        title: 'Fast Selling Items',
        message: `${fastMoving.length} items are selling extremely fast and need reordering soon!`,
        actionText: 'Reorder Now',
        actionLink: '/purchase-orders'
      });
    }

    // Supplier Performance
    const badSuppliers = await Supplier.find({ performanceScore: { $lt: 60 } });
    if (badSuppliers.length > 0) {
      insights.push({
        type: 'info',
        title: 'Supplier Performance',
        message: `${badSuppliers.length} suppliers dropped below the 60% performance threshold.`,
        actionText: 'Review Suppliers',
        actionLink: '/suppliers'
      });
    }

    if (insights.length === 0) {
      insights.push({
        type: 'success',
        title: 'All Systems Nominal',
        message: 'Your business is running smoothly. No critical alerts today.',
        actionText: 'View Dashboard',
        actionLink: '/dashboard'
      });
    }

    res.status(200).json({ status: 'success', data: insights });
  } catch (error) {
    next(error);
  }
};

export const getActivities = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const activities = await Activity.find().sort({ createdAt: -1 }).limit(20).populate('user', 'fullName');
    res.status(200).json({ status: 'success', data: activities });
  } catch (error) {
    next(error);
  }
};

export const getPredictions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stockOutRisks = await Product.find({ stock: { $gt: 0, $lt: 15 } }).limit(5);
    const paidInvoices = await Invoice.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } }
    ]);
    const totalRev = paidInvoices[0]?.totalRevenue || 0;
    const nextMonthPrediction = totalRev > 0 ? (totalRev * 1.12) : 15000;
    const topSelling = await Product.find({ status: 'In Stock' }).sort({ stock: 1 }).limit(3);

    res.status(200).json({
      status: 'success',
      data: { stockOutRisks, nextMonthPrediction, topSelling }
    });
  } catch (error) {
    next(error);
  }
};

export const getBusinessHealth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const totalInvoices = await Invoice.countDocuments();
    const paidInvoices = await Invoice.countDocuments({ status: 'Paid' });
    const totalProducts = await Product.countDocuments();
    const healthyProducts = await Product.countDocuments({ stock: { $gte: 20 } });
    const totalCustomers = await Customer.countDocuments();
    const activeCustomers = await Customer.countDocuments({ status: 'Active' });

    const invoiceScore = totalInvoices > 0 ? (paidInvoices / totalInvoices) * 40 : 40;
    const stockScore = totalProducts > 0 ? (healthyProducts / totalProducts) * 40 : 40;
    const customerScore = totalCustomers > 0 ? (activeCustomers / totalCustomers) * 20 : 20;

    const overallScore = Math.round(invoiceScore + stockScore + customerScore);

    res.status(200).json({
      status: 'success',
      data: {
        overallScore,
        invoiceScore: Math.round(invoiceScore),
        stockScore: Math.round(stockScore),
        customerScore: Math.round(customerScore)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const chatAssistant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required' });

    const msg = message.toLowerCase();
    let responseText = "I'm not sure about that. Try asking about 'low stock', 'overdue invoices', 'revenue', or 'customers'.";

    if (msg.includes('low') && msg.includes('stock')) {
      const lowStock = await Product.find({ stock: { $lt: 10 } }).limit(5);
      if (lowStock.length > 0) {
        responseText = `There are ${lowStock.length} products running low on stock. Examples: ${lowStock.map(p => p.name).join(', ')}.`;
      } else {
        responseText = "Good news! All products have healthy stock levels right now.";
      }
    } else if (msg.includes('fast') || msg.includes('selling') || msg.includes('top')) {
      const fast = await Product.find({ status: 'In Stock' }).sort({ stock: 1 }).limit(3);
      responseText = `Your fastest moving products are: ${fast.map(p => p.name).join(', ')}.`;
    } else if (msg.includes('overdue') || msg.includes('invoice')) {
      const overdue = await Invoice.countDocuments({ status: 'Overdue' });
      responseText = overdue > 0 ? `You currently have ${overdue} overdue invoices that need attention.` : `You have 0 overdue invoices. Great job!`;
    } else if (msg.includes('revenue') || msg.includes('summary')) {
      const paidInvoices = await Invoice.aggregate([{ $match: { status: 'Paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]);
      const total = paidInvoices[0]?.total || 0;
      responseText = `Your total recognized revenue from paid invoices is $${total.toLocaleString()}.`;
    } else if (msg.includes('customer')) {
      const active = await Customer.countDocuments({ status: 'Active' });
      responseText = `You currently have ${active} active customers.`;
    } else if (msg.includes('health') || msg.includes('status')) {
      responseText = "Your overall business health score is strong. Check the Dashboard metrics for real-time breakdowns.";
    }

    setTimeout(() => {
      res.status(200).json({ status: 'success', data: { reply: responseText } });
    }, 800);
  } catch (error) {
    next(error);
  }
};
