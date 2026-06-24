import GRN from '../models/grn.model';
import { createOne, getOne, getAll, updateOne, deleteOne } from './base.controller';

export const createGRN = createOne(GRN);
export const getGRN = getOne(GRN, { path: 'purchaseOrder', select: 'status expectedDate' });
export const getAllGRNs = getAll(GRN, ['inspector', 'status'], { path: 'purchaseOrder', select: 'status expectedDate' });
export const updateGRN = updateOne(GRN);
export const deleteGRN = deleteOne(GRN);
