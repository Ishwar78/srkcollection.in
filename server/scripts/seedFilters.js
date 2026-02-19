import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Filter from '../models/Filter.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://sharmaishwar970:ISHWAR123@cluster0.b73q6ph.mongodb.net/Vastra';

async function seedFilters() {
    try {
        console.log('🔄 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        console.log('🧹 Clearing existing filters...');
        await Filter.deleteMany({});

        const filters = [
            // Sizes
            { type: 'size', name: 'XS', order: 1 },
            { type: 'size', name: 'S', order: 2 },
            { type: 'size', name: 'M', order: 3 },
            { type: 'size', name: 'L', order: 4 },
            { type: 'size', name: 'XL', order: 5 },
            { type: 'size', name: 'XXL', order: 6 },

            // Colors
            { type: 'color', name: 'Red', hex: '#FF0000', order: 1 },
            { type: 'color', name: 'Blue', hex: '#0000FF', order: 2 },
            { type: 'color', name: 'Green', hex: '#008000', order: 3 },
            { type: 'color', name: 'Black', hex: '#000000', order: 4 },
            { type: 'color', name: 'White', hex: '#FFFFFF', order: 5 },
            { type: 'color', name: 'Yellow', hex: '#FFFF00', order: 6 },
            { type: 'color', name: 'Pink', hex: '#FFC0CB', order: 7 },
            { type: 'color', name: 'Purple', hex: '#800080', order: 8 },

            // Ethnic Subcategories
            { type: 'ethnicSubcategory', name: 'Kurtas', order: 1 },
            { type: 'ethnicSubcategory', name: 'Sarees', order: 2 },
            { type: 'ethnicSubcategory', name: 'Lehengas', order: 3 },
            { type: 'ethnicSubcategory', name: 'Salwar Suits', order: 4 },

            // Western Subcategories
            { type: 'westernSubcategory', name: 'Dresses', order: 1 },
            { type: 'westernSubcategory', name: 'Tops', order: 2 },
            { type: 'westernSubcategory', name: 'Jeans', order: 3 },
            { type: 'westernSubcategory', name: 'Skirts', order: 4 },
        ];

        console.log('✨ Creating filters...');
        await Filter.insertMany(filters.map(f => ({ ...f, isActive: true })));

        console.log(`✅ Successfully seeded ${filters.length} filters`);

        await mongoose.disconnect();
        console.log('✅ Database connection closed');
    } catch (error) {
        console.error('❌ Error seeding filters:', error);
        process.exit(1);
    }
}

seedFilters();
