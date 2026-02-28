import express from 'express';
import Product from '../models/Product.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';
import { isValidObjectId } from '../utils/validation.js';

const router = express.Router();

// Utility function to generate slug from product name
function generateSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

// Get all active products (public)
router.get('/', async (req, res) => {
  try {
    const { category, search, sortBy } = req.query;

    let query = { isActive: true };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    let products = Product.find(query);

    if (sortBy === 'price-low') {
      products = products.sort({ price: 1 });
    } else if (sortBy === 'price-high') {
      products = products.sort({ price: -1 });
    } else if (sortBy === 'latest') {
      products = products.sort({ createdAt: -1 });
    } else if (sortBy === 'rating') {
      products = products.sort({ rating: -1 });
    }

    const result = await products.lean().exec();

    res.json({
      success: true,
      products: result || [],
      total: result?.length || 0,
    });
  } catch (error) {
    console.error('Error fetching products:', error.message || error);
    res.status(500).json({
      error: 'Failed to fetch products',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get all products (admin - including inactive)
router.get('/admin/all', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const products = await Product.find().lean();

    res.json({
      success: true,
      products,
      total: products.length,
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Generate slugs for all products (admin)
router.post('/admin/generate-slugs', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const products = await Product.find();
    let updated = 0;
    let errors = [];

    for (const product of products) {
      if (!product.slug) {
        const slug = generateSlug(product.name);

        // Check if this slug already exists
        const existingWithSlug = await Product.findOne({ slug, _id: { $ne: product._id } });

        if (existingWithSlug) {
          errors.push({ id: product._id, name: product.name, error: 'Slug already exists' });
          continue;
        }

        product.slug = slug;
        await product.save();
        updated++;
      }
    }

    res.json({
      success: true,
      message: `Generated slugs for ${updated} products`,
      updated,
      errors,
    });
  } catch (error) {
    console.error('Error generating slugs:', error);
    res.status(500).json({ error: 'Failed to generate slugs', details: error.message });
  }
});

// Get single product by slug (public)
router.get('/slug/:slug', async (req, res) => {
  try {
    const slugParam = req.params.slug.toLowerCase();

    // Try to find by slug first
    let product = await Product.findOne({ slug: slugParam }).lean();

    // If not found, try matching by name (converted to slug format)
    if (!product) {
      const nameAsSlug = generateSlug(slugParam);
      product = await Product.findOne({ name: { $regex: slugParam, $options: 'i' } }).lean();
    }

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error('Error fetching product by slug:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Get single product by ID (public)
router.get('/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const product = await Product.findById(req.params.id).lean();

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Create product (admin)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      originalPrice,
      category,
      image,
      images,
      sizes,
      colors,
      stock,
      stockBySize,
      stockByColor,
      rating,
      isNewProduct,
      isBestseller,
      isWinter,
      isSummer,
      manualViewCount,
      videoUrl,
    } = req.body;

    if (!name || !description || !price || !category || !image) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const slug = generateSlug(name);

    // Check if slug already exists
    const existingProduct = await Product.findOne({ slug });
    if (existingProduct) {
      return res.status(400).json({ error: 'A product with similar name already exists. Please use a different name.' });
    }

    const product = new Product({
      name,
      slug,
      description,
      price,
      originalPrice: originalPrice || price,
      category,
      image,
      images: images || [image],
      sizes: sizes || [],
      colors: colors || [],
      stock: stock || 0,
      stockBySize: stockBySize || [],
      stockByColor: stockByColor || [],
      rating: rating || 0,
      isNewProduct: isNewProduct || false,
      isBestseller: isBestseller || false,
      isSummer: isSummer || false,
      isWinter: isWinter || false,
      isActive: true,
      manualViewCount: manualViewCount || 0,
      videoUrl,
    });

    await product.save();
    res.status(201).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Update product (admin)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const {
      name,
      description,
      price,
      originalPrice,
      category,
      image,
      images,
      sizes,
      colors,
      stock,
      stockBySize,
      stockByColor,
      rating,
      isActive,
      isNewProduct,
      isBestseller,
      isSummer,
      isWinter,
      manualViewCount,
      videoUrl,
    } = req.body;

    // Get current product to check if name changed
    const currentProduct = await Product.findById(req.params.id);
    if (!currentProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Generate new slug if name changed
    let slug = currentProduct.slug;
    if (name && name !== currentProduct.name) {
      slug = generateSlug(name);

      // Check if new slug already exists (exclude current product)
      const existingProduct = await Product.findOne({ slug, _id: { $ne: req.params.id } });
      if (existingProduct) {
        return res.status(400).json({ error: 'A product with similar name already exists. Please use a different name.' });
      }
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name,
        slug,
        description,
        price,
        originalPrice,
        category,
        image,
        images,
        sizes,
        colors,
        stock,
        stockBySize,
        stockByColor,
        rating,
        isActive,
        isNewProduct,
        isBestseller,
        isSummer,
        isWinter,
        manualViewCount,
        videoUrl,
        updatedAt: new Date(),
      },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Delete product (admin)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Bulk delete products (admin)
router.post('/admin/delete-many', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'No product IDs provided' });
    }

    const result = await Product.deleteMany({ _id: { $in: ids } });

    res.json({
      success: true,
      message: `${result.deletedCount} products deleted successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Error bulk deleting products:', error);
    res.status(500).json({ error: 'Failed to delete products' });
  }
});

export default router;
