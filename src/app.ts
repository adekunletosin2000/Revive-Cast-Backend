import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
// MUST include .js extensions for ESM
import userRoutes from './api/userRoutes.js';
import messageRoutes from './api/messageRoutes.js';

dotenv.config();

const app = express(); // Initialize app FIRST

app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("🔥 MongoDB Connected");
  } catch (err) {
    console.error(err);
  }
};

connectDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));