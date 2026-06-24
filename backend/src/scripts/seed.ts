import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/user.model';
import Product from '../models/product.model';
import Customer from '../models/customer.model';
import Supplier from '../models/supplier.model';
import { connectDB } from '../config/db';

dotenv.config();

const importData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Product.deleteMany();
    await Customer.deleteMany();
    await Supplier.deleteMany();

    console.log('Data Cleared...');

    // Create Admin User
    const adminUser = await User.create({
      fullName: 'Diksha Admin',
      email: 'admin@skybirsk.com',
      password: 'password123',
      role: 'Admin',
      status: 'Active'
    });

    console.log('Admin User Created:', adminUser.email);

    // Create Products
    const products = await Product.insertMany([
      { name: 'Ergonomic Office Chair', category: 'Furniture', price: 299.99, stock: 45, status: 'In Stock', sku: 'FUR-001' },
      { name: 'MacBook Pro 16"', category: 'Electronics', price: 2499.00, stock: 12, status: 'Low Stock', sku: 'ELE-001' },
      { name: 'Standing Desk', category: 'Furniture', price: 599.00, stock: 0, status: 'Out of Stock', sku: 'FUR-002' }
    ]);

    // Create Customers
    const customers = await Customer.insertMany([
      { name: 'Alice Freeman', email: 'alice@example.com', phone: '+1 555-0100', company: 'TechCorp', status: 'Active' },
      { name: 'Bob Smith', email: 'bob@example.com', phone: '+1 555-0101', company: 'Innovate LLC', status: 'Inactive' }
    ]);

    // Create Suppliers
    const suppliers = await Supplier.insertMany([
      { name: 'Global Tech Supplies', contactPerson: 'John Doe', email: 'john@globaltech.com', performanceScore: 95 },
      { name: 'Office Furniture Direct', contactPerson: 'Jane Smith', email: 'jane@officedirect.com', performanceScore: 88 }
    ]);

    console.log('Dummy Data Imported Successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error importing data: ${error}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  console.log('Destroying data...');
  // Logic to destroy could go here
} else {
  importData();
}
