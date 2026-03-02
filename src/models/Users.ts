import { Schema, model, Document, Types } from 'mongoose';

// 1. Define the Interface for TypeScript
export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: 'user' | 'admin';
  favorites: Types.ObjectId[];
  downloadHistory: Types.ObjectId[];
  listeningProgress: Array<{
    messageId: Types.ObjectId;
    lastPosition: number;
    updatedAt: Date;
  }>;
}

// 2. Define the Schema
const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false }, 
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  
  // Array of Message IDs
  favorites: [{ type: Schema.Types.ObjectId, ref: 'Message' }],
  downloadHistory: [{ type: Schema.Types.ObjectId, ref: 'Message' }],
  
  // Track where the user stopped listening/watching
  listeningProgress: [{
    messageId: { type: Schema.Types.ObjectId, ref: 'Message' },
    lastPosition: { type: Number, default: 0 },
    updatedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

// 3. Export the Model
export const User = model<IUser>('User', UserSchema);