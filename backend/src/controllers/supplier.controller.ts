import Supplier from '../models/supplier.model';
import { createOne, getOne, getAll, updateOne, deleteOne } from './base.controller';

export const createSupplier = createOne(Supplier);
export const getSupplier = getOne(Supplier);
export const getAllSuppliers = getAll(Supplier, ['name', 'email', 'contactPerson']);
export const updateSupplier = updateOne(Supplier);
export const deleteSupplier = deleteOne(Supplier);
