import PurchaseOrder from '../models/purchaseOrder.model';
import { createOne, getOne, getAll, updateOne, deleteOne } from './base.controller';

export const createPurchaseOrder = createOne(PurchaseOrder);
export const getPurchaseOrder = getOne(PurchaseOrder, { path: 'supplier', select: 'name email' });
export const getAllPurchaseOrders = getAll(PurchaseOrder, ['status'], { path: 'supplier', select: 'name email' });
export const updatePurchaseOrder = updateOne(PurchaseOrder);
export const deletePurchaseOrder = deleteOne(PurchaseOrder);
