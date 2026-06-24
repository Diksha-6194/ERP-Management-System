import mongoose, { Document } from 'mongoose';

export interface IGRN extends Document {
  purchaseOrder: mongoose.Types.ObjectId;
  receivedDate: Date;
  inspector: string;
  status: 'Pending Review' | 'Approved' | 'Rejected';
}

const grnSchema = new mongoose.Schema({
  purchaseOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseOrder', required: true },
  receivedDate: { type: Date, default: Date.now },
  inspector: { type: String, required: true },
  status: { type: String, enum: ['Pending Review', 'Approved', 'Rejected'], default: 'Pending Review' },
}, { timestamps: true });

export default mongoose.model<IGRN>('GRN', grnSchema);
