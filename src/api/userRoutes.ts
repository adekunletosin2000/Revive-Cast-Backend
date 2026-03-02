import { Router, Response } from 'express';
import { protect, AuthRequest } from '../middleware/authMiddleware.js';
import { User } from '../models/Users.js';

const router = Router();

// Add to Favorites
router.post('/favorites/:messageId', protect, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: "User not found" });

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { favorites: req.params.messageId }
    });
    res.json({ message: "Added to favorites" });
  } catch (error) {
    res.status(500).json({ error: "Could not add favorite" });
  }
});

// Sync Listening Progress
router.post('/progress', protect, async (req: AuthRequest, res: Response) => {
  const { messageId, position } = req.body;
  const userId = req.user?._id;

  try {
    // 1. Try to update an existing progress entry for this message
    const result = await User.updateOne(
      { _id: userId, "listeningProgress.messageId": messageId },
      { $set: { "listeningProgress.$.lastPosition": position, "listeningProgress.$.updatedAt": new Date() } }
    );

    // 2. If no record was modified, it's a new message for this user
    if (result.matchedCount === 0) {
      await User.updateOne(
        { _id: userId },
        { $push: { listeningProgress: { messageId, lastPosition: position } } }
      );
    }
    res.status(200).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to sync progress" });
  }
});

export default router;