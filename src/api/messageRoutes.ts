import { Router } from 'express';
import { Message } from '../models/Message.js';

const router = Router();

router.get('/', async (req, res) => {
  const { 
    page = 1, 
    limit = 20, 
    search, 
    category, 
    pastor, 
    type // 'audio' or 'video'
  } = req.query;

  const filter: any = {};

  if (search) {
    filter.$text = { $search: search as string };
  }
  if (category) filter.category = category;
  if (pastor) filter.pastor = pastor;
  if (type) filter.mediaType = type;

  try {
    const messages = await Message.find(filter)
      .populate('category', 'name')
      .sort(search ? { score: { $meta: 'textScore' } } : { publishedAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Message.countDocuments(filter);

    res.json({
      data: messages,
      meta: {
        total,
        page: Number(page),
        lastPage: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

export default router;