import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

// ===== ROUTES =====
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import heroMediaRoutes from './routes/heroMedia.js';
import productsRoutes from './routes/products.js';
import categoriesRoutes from './routes/categories.js';
import ticketsRoutes from './routes/tickets.js';
import couponsRoutes from './routes/coupons.js';
import sizeChartsRoutes from './routes/sizeCharts.js';
import ordersRoutes from './routes/orders.js';
import invoicesRoutes from './routes/invoices.js';
import videosRoutes from './routes/videos.js';
import sidebarVideosRoutes from './routes/sidebarVideos.js';
import bannersRoutes from './routes/banners.js';
import reviewsRoutes from './routes/reviews.js';
import offersRoutes from './routes/offers.js';
import collectionsRoutes from './routes/collections.js';
import productSectionsRoutes from './routes/productSections.js';
import sectionSettingsRoutes from './routes/sectionSettings.js';
import filtersRoutes from './routes/filters.js';
import inquiryRoutes from './routes/inquiry.js';
import chatbotSettingsRoutes from './routes/chatbotSettings.js';
import newsletterRoutes from './routes/newsletter.js';

// ===== MODELS =====
import User from './models/User.js';
import Contact from './models/Contact.js';
import HeroMedia from './models/HeroMedia.js';
import PaymentSettings from './models/PaymentSettings.js';

// ===== ENV =====
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://sharmaishwar970:ISHWAR123@cluster0.b73q6ph.mongodb.net/Vastra';

// ===== DB CONNECT =====
mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log('✅ MongoDB connected successfully!');
    await initializeAdminUser();
    await initializeContact();
    await initializeHeroMedia();
    await initializePaymentSettings();
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// ===== MIDDLEWARE =====
app.use(
  cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static('uploads'));
app.use('/uploads', express.static('uploads'));

// ===== PUBLIC API =====
app.get('/api/contact', async (req, res) => {
  try {
    let contact = await Contact.findOne();
    if (!contact) {
      contact = new Contact();
      await contact.save();
    }
    res.json({ success: true, contact });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch contact info' });
  }
});

// ===== API ROUTES (MAIN FIX) =====
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/hero-media', heroMediaRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/videos', videosRoutes);
app.use('/api/sidebar-videos', sidebarVideosRoutes);
app.use('/api/filters', filtersRoutes);
app.use('/api/tickets', ticketsRoutes);
app.use('/api/coupons', couponsRoutes);
app.use('/api/size-charts', sizeChartsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/invoices', invoicesRoutes);
app.use('/api/banners', bannersRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/offers', offersRoutes);
app.use('/api/collections', collectionsRoutes);
app.use('/api/product-sections', productSectionsRoutes);
app.use('/api/section-settings', sectionSettingsRoutes);
app.use('/api/inquiry', inquiryRoutes);
app.use('/api/chatbot-settings', chatbotSettingsRoutes);
app.use('/api/newsletter', newsletterRoutes);

// ===== HEALTH CHECK =====
app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'Server running fine' });
});

// ===== ERROR HANDLER =====
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API Base URL: /api`);
});

// ===================================================
// ================== INIT FUNCTIONS ==================
// ===================================================

async function initializeAdminUser() {
  try {
    const existingAdmin = await User.findOne({ email: 'admin@vasstra.com' });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin@123', 10);
      await User.create({
        name: 'Vasstra Admin',
        email: 'admin@vasstra.com',
        password: hashedPassword,
        phone: '+91-9876543210',
        role: 'admin',
        isActive: true,
      });
      console.log('✅ Admin user created');
    }
  } catch (err) {
    console.error('Admin init error:', err);
  }
}

async function initializeContact() {
  try {
    const exists = await Contact.findOne();
    if (!exists) {
      await Contact.create({
        phone: '+91 98765 43210',
        email: 'support@vasstra.com',
        address: 'Mumbai, Maharashtra',
        whatsapp: '919876543210',
      });
      console.log('✅ Contact initialized');
    }
  } catch (err) {
    console.error('Contact init error:', err);
  }
}

async function initializeHeroMedia() {
  try {
    const count = await HeroMedia.countDocuments();
    if (count === 0) {
      await HeroMedia.insertMany([
        {
          title: 'New Arrivals',
          subtitle: 'Festive Suit Collection',
          description: 'Discover exquisite ethnic wear',
          mediaUrl:
            'https://images.unsplash.com/photo-1610706406159-b21bd25c5e9c',
          mediaType: 'image',
          isActive: true,
        },
      ]);
      console.log('✅ Hero media initialized');
    }
  } catch (err) {
    console.error('Hero media init error:', err);
  }
}

async function initializePaymentSettings() {
  try {
    const exists = await PaymentSettings.findOne();
    if (!exists) {
      await PaymentSettings.create({
        upiEnabled: true,
        upiName: 'Vasstra Payments',
        codePaymentEnabled: true,
      });
      console.log('✅ Payment settings initialized');
    }
  } catch (err) {
    console.error('Payment settings init error:', err);
  }
}
