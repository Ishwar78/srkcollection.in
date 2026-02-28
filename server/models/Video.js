import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    default: 'Untitled Video',
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  url: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    default: 'ETHNIC WEAR',
    trim: true
  },
  price: {
    type: Number,
    default: 0,
    min: 0
  },
  originalPrice: {
    type: Number,
    default: 0,
    min: 0
  },
  badge: {
    type: String,
    enum: ['NEW', 'BESTSELLER', null],
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  productId: {
    type: String,
    default: ''
  },
  order: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Video', videoSchema);
