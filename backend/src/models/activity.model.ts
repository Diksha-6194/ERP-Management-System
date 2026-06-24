import mongoose, { Document } from 'mongoose';

export interface IActivity extends Document {
  action: 'Create' | 'Update' | 'Delete' | 'Login' | 'Export';
  module: string;
  details: string;
  user?: mongoose.Types.ObjectId;
}

const activitySchema = new mongoose.Schema({
  action: { type: String, required: true, enum: ['Create', 'Update', 'Delete', 'Login', 'Export'] },
  module: { type: String, required: true },
  details: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

export default mongoose.model<IActivity>('Activity', activitySchema);
