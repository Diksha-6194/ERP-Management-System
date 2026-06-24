import { Router } from 'express';
import { protect, authorize } from '../middlewares/auth.middleware';
import * as authController from '../controllers/auth.controller';
import * as userController from '../controllers/user.controller';
import * as productController from '../controllers/product.controller';
import * as customerController from '../controllers/customer.controller';
import * as supplierController from '../controllers/supplier.controller';
import * as salesOrderController from '../controllers/salesOrder.controller';
import * as poController from '../controllers/purchaseOrder.controller';
import * as grnController from '../controllers/grn.controller';
import * as invoiceController from '../controllers/invoice.controller';
import analyticsRoutes from './analytics.routes';

const router = Router();

router.use('/analytics', analyticsRoutes);

// Auth Routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

// Helper function removed

// Manually mapping controllers to ensure exact export names match
router.route('/users').get(protect, authorize('Admin'), userController.getAllUsers).post(protect, authorize('Admin'), userController.createUser);
router.route('/users/:id').get(protect, authorize('Admin'), userController.getUser).put(protect, authorize('Admin'), userController.updateUser).delete(protect, authorize('Admin'), userController.deleteUser);

router.route('/products').get(protect, productController.getAllProducts).post(protect, authorize('Admin', 'Manager'), productController.createProduct);
router.route('/products/:id').get(protect, productController.getProduct).put(protect, authorize('Admin', 'Manager'), productController.updateProduct).delete(protect, authorize('Admin'), productController.deleteProduct);

router.route('/customers').get(protect, customerController.getAllCustomers).post(protect, authorize('Admin', 'Manager'), customerController.createCustomer);
router.route('/customers/:id').get(protect, customerController.getCustomer).put(protect, authorize('Admin', 'Manager'), customerController.updateCustomer).delete(protect, authorize('Admin'), customerController.deleteCustomer);

router.route('/suppliers').get(protect, supplierController.getAllSuppliers).post(protect, authorize('Admin', 'Manager'), supplierController.createSupplier);
router.route('/suppliers/:id').get(protect, supplierController.getSupplier).put(protect, authorize('Admin', 'Manager'), supplierController.updateSupplier).delete(protect, authorize('Admin'), supplierController.deleteSupplier);

router.route('/sales-orders').get(protect, salesOrderController.getAllSalesOrders).post(protect, authorize('Admin', 'Manager'), salesOrderController.createSalesOrder);
router.route('/sales-orders/:id').get(protect, salesOrderController.getSalesOrder).put(protect, authorize('Admin', 'Manager'), salesOrderController.updateSalesOrder).delete(protect, authorize('Admin'), salesOrderController.deleteSalesOrder);

router.route('/purchase-orders').get(protect, poController.getAllPurchaseOrders).post(protect, authorize('Admin', 'Manager'), poController.createPurchaseOrder);
router.route('/purchase-orders/:id').get(protect, poController.getPurchaseOrder).put(protect, authorize('Admin', 'Manager'), poController.updatePurchaseOrder).delete(protect, authorize('Admin'), poController.deletePurchaseOrder);

router.route('/grn').get(protect, grnController.getAllGRNs).post(protect, authorize('Admin', 'Manager'), grnController.createGRN);
router.route('/grn/:id').get(protect, grnController.getGRN).put(protect, authorize('Admin', 'Manager'), grnController.updateGRN).delete(protect, authorize('Admin'), grnController.deleteGRN);

router.route('/invoices').get(protect, invoiceController.getAllInvoices).post(protect, authorize('Admin', 'Manager'), invoiceController.createInvoice);
router.route('/invoices/:id').get(protect, invoiceController.getInvoice).put(protect, authorize('Admin', 'Manager'), invoiceController.updateInvoice).delete(protect, authorize('Admin'), invoiceController.deleteInvoice);

export default router;
