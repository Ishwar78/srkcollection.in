import express from 'express';
import NewsletterSubscription from '../models/NewsletterSubscription.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Subscribe to newsletter (public)
router.post('/subscribe', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if already subscribed
    const existing = await NewsletterSubscription.findOne({ email: email.toLowerCase() });
    if (existing) {
      if (existing.isActive) {
        return res.status(400).json({ error: 'Email is already subscribed' });
      } else {
        // Reactivate subscription
        existing.isActive = true;
        existing.unsubscribedAt = null;
        await existing.save();
        return res.json({
          success: true,
          message: 'Subscription reactivated',
        });
      }
    }

    // Create new subscription
    const subscription = new NewsletterSubscription({ email });
    await subscription.save();

    res.status(201).json({
      success: true,
      message: 'Successfully subscribed to newsletter',
      subscription,
    });
  } catch (error) {
    console.error('Error subscribing to newsletter:', error);
    res.status(500).json({ error: 'Failed to subscribe to newsletter' });
  }
});

// Get all subscriptions (admin)
router.get('/admin/all', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const subscriptions = await NewsletterSubscription.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      subscriptions,
      total: subscriptions.length,
      active: subscriptions.filter((s) => s.isActive).length,
      inactive: subscriptions.filter((s) => !s.isActive).length,
    });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    res.status(500).json({ error: 'Failed to fetch subscriptions' });
  }
});

// Delete subscription (admin)
router.delete('/admin/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const subscription = await NewsletterSubscription.findByIdAndDelete(req.params.id);

    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    res.json({
      success: true,
      message: 'Subscription deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting subscription:', error);
    res.status(500).json({ error: 'Failed to delete subscription' });
  }
});

// Unsubscribe (soft delete)
router.put('/admin/:id/unsubscribe', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const subscription = await NewsletterSubscription.findByIdAndUpdate(
      req.params.id,
      {
        isActive: false,
        unsubscribedAt: new Date(),
      },
      { new: true }
    );

    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    res.json({
      success: true,
      message: 'Unsubscribed successfully',
      subscription,
    });
  } catch (error) {
    console.error('Error unsubscribing:', error);
    res.status(500).json({ error: 'Failed to unsubscribe' });
  }
});

export default router;
