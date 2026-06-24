import Customer from '../models/customer.model';
import { createOne, getOne, getAll, updateOne, deleteOne } from './base.controller';

export const createCustomer = createOne(Customer);
export const getCustomer = getOne(Customer);
export const getAllCustomers = getAll(Customer, ['name', 'email', 'company']);
export const updateCustomer = updateOne(Customer);
export const deleteCustomer = deleteOne(Customer);
