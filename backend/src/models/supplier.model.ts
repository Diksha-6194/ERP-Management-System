import mongoose, { Document } from 'mongoose';

export interface ISupplier extends Document {
  name: string;
  contactPerson: string;
  email: string;
  performanceScore: number;
}

const supplierSchema = new mongoose.Schema({
  name: { type: String, required: true },
  contactPerson: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  performanceScore: { type: Number, min: 0, max: 100, default: 100 },
}, { timestamps: true });

export default mongoose.model<ISupplier>('Supplier', supplierSchema);
