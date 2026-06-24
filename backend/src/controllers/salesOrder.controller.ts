import SalesOrder from '../models/salesOrder.model';
import { createOne, getOne, getAll, updateOne, deleteOne } from './base.controller';

export const createSalesOrder = createOne(SalesOrder);
export const getSalesOrder = getOne(SalesOrder, { path: 'customer', select: 'name email' });
export const getAllSalesOrders = getAll(SalesOrder, ['status'], { path: 'customer', select: 'name email' });
export const updateSalesOrder = updateOne(SalesOrder);
export const deleteSalesOrder = deleteOne(SalesOrder);
