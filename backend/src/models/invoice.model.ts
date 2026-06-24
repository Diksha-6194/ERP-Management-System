import mongoose, { Document } from 'mongoose';

export interface IInvoice extends Document {
  salesOrder: mongoose.Types.ObjectId;
  issueDate: Date;
  dueDate: Date;
  amount: number;
  status: 'Unpaid' | 'Paid' | 'Overdue';
}

const invoiceSchema = new mongoose.Schema({
  salesOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', required: true },
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  amount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['Unpaid', 'Paid', 'Overdue'], default: 'Unpaid' },
}, { timestamps: true });

export default mongoose.model<IInvoice>('Invoice', invoiceSchema);
