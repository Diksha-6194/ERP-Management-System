import User from '../models/user.model';
import { createOne, getOne, getAll, updateOne, deleteOne } from './base.controller';

export const createUser = createOne(User);
export const getUser = getOne(User);
export const getAllUsers = getAll(User, ['fullName', 'email', 'role']);
export const updateUser = updateOne(User);
export const deleteUser = deleteOne(User);
