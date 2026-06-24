import Product from '../models/product.model';
import { createOne, getOne, getAll, updateOne, deleteOne } from './base.controller';

export const createProduct = createOne(Product);
export const getProduct = getOne(Product);
export const getAllProducts = getAll(Product, ['name', 'category', 'sku']);
export const updateProduct = updateOne(Product);
export const deleteProduct = deleteOne(Product);
