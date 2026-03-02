import { Schema, model, Document, Types } from 'mongoose';

// 1. Define the TypeScript Interface for the Message document
export interface IMessage extends Document {
  title: string;
  pastor: string;
  description?: string;
  category: Types.ObjectId;
  mediaType: 'audio' | 'video';
  hlsUrl: string;       // For adaptive bitrate streaming
  downloadUrl?: string; // For offline storage in the mobile app
  thumbnailUrl?: string;
  duration: number;     // Duration in seconds
  viewCount: number;
  isLive: boolean;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

// 2. Define the Schema
const MessageSchema = new Schema<IMessage>({
  title: { 
    type: String, 
    required: true, 
    index: true 
  },
  pastor: { 
    type: String, 
    required: true, 
    index: true 
  },
  description: { 
    type: String 
  },
  category: { 
    type: Schema.Types.ObjectId, 
    ref: 'Category', 
    required: true 
  },
  mediaType: { 
    type: String, 
    enum: ['audio', 'video'], 
    default: 'audio' 
  },
  hlsUrl: { 
    type: String, 
    required: true 
  },
  downloadUrl: { 
    type: String 
  },
  thumbnailUrl: { 
    type: String 
  },
  duration: { 
    type: Number, 
    default: 0 
  },
  viewCount: { 
    type: Number, 
    default: 0 
  },
  isLive: { 
    type: Boolean, 
    default: false 
  },
  publishedAt: { 
    type: Date, 
    default: Date.now 
  }
}, { 
  timestamps: true // Automatically manages createdAt and updatedAt
});

// 3. Create Indexes for the Library's Search Functionality
// This allows the "Revive Cast" app to perform keyword searches across 5,000+ messages
MessageSchema.index({ 
  title: 'text', 
  pastor: 'text', 
  description: 'text' 
}, {
  weights: {
    title: 10,
    pastor: 5,
    description: 1
  },
  name: "MessageSearchIndex"
});

// 4. Named Export (Matches the import style in your routes)
export const Message = model<IMessage>('Message', MessageSchema);