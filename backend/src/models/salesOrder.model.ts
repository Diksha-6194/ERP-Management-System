import mongoose, { Document } from 'mongoose';

export interface ISalesOrder extends Document {
  customer: mongoose.Types.ObjectId;
  orderDate: Date;
  totalAmount: number;
  status: 'Pending' | 'Processing' | 'Completed' | 'Cancelled';
}

const salesOrderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  orderDate: { type: Date, default: Date.now },
  totalAmount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['Pending', 'Processing', 'Completed', 'Cancelled'], default: 'Pending' },
}, { timestamps: true });

export default mongoose.model<ISalesOrder>('SalesOrder', salesOrderSchema);
