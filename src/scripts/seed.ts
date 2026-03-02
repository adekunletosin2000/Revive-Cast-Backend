import mongoose from 'mongoose';
import dotenv from 'dotenv';
// FIX: Added ../ to paths to correctly locate models from the scripts folder
import { Message } from '../models/Message.js';
import { Category } from '../models/Category.js';

dotenv.config();

const pastors = ["Pastor John Doe", "Evangelist Sarah Smith", "Dr. David Wright"];
const categories = ["Revival Teachings", "Faith & Healing", "Prophetic Ministry", "Deep Bible Study"];

const seedMessages = async () => {
  try {
    // Ensure MONGO_URI is defined
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing from .env file");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to DB for seeding...");

    // 1. Clear existing data
    await Message.deleteMany({});
    await Category.deleteMany({});

    // 2. Create Categories first
    const categoryDocs = await Category.insertMany(
      categories.map(name => ({ name, description: `Messages focused on ${name}` }))
    );

    // 3. Generate 5,000 Messages
    let bulkMessages = [];
    for (let i = 1; i <= 5000; i++) {
      const randomCat = categoryDocs[Math.floor(Math.random() * categoryDocs.length)];
      const randomPastor = pastors[Math.floor(Math.random() * pastors.length)];
      
      bulkMessages.push({
        title: `Message ${i}: The Sound of Abundance`,
        pastor: randomPastor,
        description: `This is a powerful teaching on spiritual growth, part ${i} of the series.`,
        category: randomCat._id,
        mediaType: i % 5 === 0 ? 'video' : 'audio',
        hlsUrl: "https://d123.cloudfront.net/out/v1/playlist.m3u8",
        downloadUrl: "https://s3.amazonaws.com/bucket/message.mp3",
        thumbnailUrl: "https://via.placeholder.com/300",
        duration: 3600 + (i * 10),
        publishedAt: new Date(Date.now() - (i * 3600000))
      });

      // Insert in batches of 1000 for memory efficiency
      if (bulkMessages.length === 1000) {
        await Message.insertMany(bulkMessages);
        console.log(`Inserted ${i} messages...`);
        bulkMessages = []; // Clear the array
      }
    }

    // Final check for any leftover messages (e.g., if total wasn't a multiple of 1000)
    if (bulkMessages.length > 0) {
        await Message.insertMany(bulkMessages);
    }

    console.log("✅ Database seeded successfully with 5,000 messages!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seedMessages();