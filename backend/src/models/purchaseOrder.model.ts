import mongoose, { Document } from 'mongoose';

export interface IPurchaseOrder extends Document {
  supplier: mongoose.Types.ObjectId;
  expectedDate: Date;
  totalCost: number;
  status: 'Draft' | 'Sent' | 'Partially Received' | 'Fulfilled';
}

const purchaseOrderSchema = new mongoose.Schema({
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  expectedDate: { type: Date, required: true },
  totalCost: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['Draft', 'Sent', 'Partially Received', 'Fulfilled'], default: 'Draft' },
}, { timestamps: true });

export default mongoose.model<IPurchaseOrder>('PurchaseOrder', purchaseOrderSchema);
