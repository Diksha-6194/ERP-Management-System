import Invoice from '../models/invoice.model';
import { createOne, getOne, getAll, updateOne, deleteOne } from './base.controller';

export const createInvoice = createOne(Invoice);
export const getInvoice = getOne(Invoice, { path: 'salesOrder', select: 'totalAmount status' });
export const getAllInvoices = getAll(Invoice, ['status'], { path: 'salesOrder', select: 'totalAmount status' });
export const updateInvoice = updateOne(Invoice);
export const deleteInvoice = deleteOne(Invoice);
