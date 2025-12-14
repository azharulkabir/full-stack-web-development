const mongoose = require('mongoose');
require('dotenv').config();

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/illiyeen';

// Product Schema (same shape as server.js)
const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    image: { type: String, required: false },
    color: { type: String },
    sizes: [{ type: String }],
    details: [String],
    description: String,
    images: [String]
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

// Sample watch products (codes match watches_details.html)
const watches = [
    {
        name: 'Platinum Watch Model A',
        code: '779004',
        price: 21950,
        category: 'Watches',
        image: '/images/watch-1.jpg',
        details: ['Stainless steel', '38mm', 'Water resistant'],
        description: 'Elegant platinum finish watch with reliable quartz movement.',
        images: ['/images/watch-1.jpg']
    },
    {
        name: 'Platinum Watch Model B',
        code: '779005',
        price: 21950,
        category: 'Watches',
        image: '/images/watch-2.jpg',
        details: ['Stainless steel', '40mm', 'Water resistant'],
        description: 'Classic design with a comfortable strap and clear dial.',
        images: ['/images/watch-2.jpg']
    },
    {
        name: 'Platinum Watch Model C',
        code: '779006',
        price: 21950,
        category: 'Watches',
        image: '/images/watch-3.jpg',
        details: ['Stainless steel', '42mm', 'Scratch resistant'],
        description: 'Sporty yet refined, suitable for everyday wear.',
        images: ['/images/watch-3.jpg']
    },
    {
        name: 'Platinum Watch Model D',
        code: '779007',
        price: 21950,
        category: 'Watches',
        image: '/images/watch-4.jpg',
        details: ['Platinum plated', '40mm', 'Leather strap'],
        description: 'Premium plating with premium leather strap for a formal look.',
        images: ['/images/watch-4.jpg']
    },
    {
        name: 'Platinum Watch Model E',
        code: '779001',
        price: 21450,
        category: 'Watches',
        image: '/images/watch-5.jpg',
        details: ['Stainless steel', '36mm', 'Lightweight'],
        description: 'Lightweight and versatile, a great everyday companion.',
        images: ['/images/watch-5.jpg']
    }
];

async function seedWatches() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ MongoDB Connected');

        console.log('\nClearing existing watches...');
        const deleteResult = await Product.deleteMany({ category: 'Watches' });
        console.log(`✅ Removed ${deleteResult.deletedCount} existing watches`);

        console.log('\nAdding new watches...');
        const inserted = await Product.insertMany(watches, { ordered: false });
        console.log(`✅ Successfully added ${inserted.length} watches!`);

        inserted.forEach(p => console.log(`  - ${p.name} (${p.code}) - BDT ${p.price}`));

        console.log('\n✨ Watches seeding completed.');
        process.exit(0);
    } catch (error) {
        // handle duplicate key or other errors gracefully
        if (error.code === 11000) {
            console.warn('Some watches were not inserted due to duplicate codes (they may already exist).');
            process.exit(0);
        }
        console.error('❌ Error seeding watches:', error);
        process.exit(1);
    }
}

seedWatches();
