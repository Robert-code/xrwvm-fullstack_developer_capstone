const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3030;
const mongoUrl = process.env.MONGODB_URL || 'mongodb://mongo_db:27017/';

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

const Reviews = require('./review');
const Dealerships = require('./dealership');

function readDataFile(filename) {
    const candidates = [
        path.join(__dirname, 'data', filename),
        path.join(__dirname, filename)
    ];

    const filepath = candidates.find(file => fs.existsSync(file));

    if (!filepath) {
        throw new Error(`Cannot find data file: ${filename}`);
    }

    return JSON.parse(fs.readFileSync(filepath, 'utf8'));
}

const reviewsData = readDataFile('reviews.json');
const dealershipsData = readDataFile('dealerships.json');

// Health check
app.get('/', (req, res) => {
    res.status(200).send('Welcome to the Mongoose API');
});

// Get all reviews
app.get('/fetchReviews', async (req, res) => {
    try {
        const documents = await Reviews.find().sort({ id: 1 });
        res.status(200).json(documents);
    } catch (error) {
        console.error('Error fetching reviews:', error);
        res.status(500).json({ error: 'Error fetching reviews' });
    }
});

// Get reviews for one dealership
app.get('/fetchReviews/dealer/:id', async (req, res) => {
    try {
        const dealerId = Number(req.params.id);

        if (!Number.isInteger(dealerId)) {
            return res.status(400).json({ error: 'Invalid dealer ID' });
        }

        const documents = await Reviews.find({
            dealership: dealerId
        }).sort({ id: 1 });

        res.status(200).json(documents);
    } catch (error) {
        console.error('Error fetching dealer reviews:', error);
        res.status(500).json({ error: 'Error fetching dealer reviews' });
    }
});

// Get all dealerships
app.get('/fetchDealers', async (req, res) => {
    try {
        const documents = await Dealerships.find().sort({ id: 1 });
        res.status(200).json(documents);
    } catch (error) {
        console.error('Error fetching dealerships:', error);
        res.status(500).json({ error: 'Error fetching dealerships' });
    }
});

// Get dealerships by state
app.get('/fetchDealers/:state', async (req, res) => {
    try {
        const state = req.params.state;

        if (state.toLowerCase() === 'all') {
            const documents = await Dealerships.find().sort({ id: 1 });
            return res.status(200).json(documents);
        }

        const documents = await Dealerships.find({
            state: { $regex: `^${state}$`, $options: 'i' }
        }).sort({ id: 1 });

        res.status(200).json(documents);
    } catch (error) {
        console.error('Error fetching dealerships by state:', error);
        res.status(500).json({ error: 'Error fetching dealerships by state' });
    }
});

// Get one dealership by ID
app.get('/fetchDealer/:id', async (req, res) => {
    try {
        const dealerId = Number(req.params.id);

        if (!Number.isInteger(dealerId)) {
            return res.status(400).json({ error: 'Invalid dealer ID' });
        }

        const documents = await Dealerships.find({
            id: dealerId
        });

        res.status(200).json(documents);
    } catch (error) {
        console.error('Error fetching dealer:', error);
        res.status(500).json({ error: 'Error fetching dealer' });
    }
});

// Insert a review
app.post('/insert_review', async (req, res) => {
    try {
        const data = req.body;

        const requiredFields = [
            'name',
            'dealership',
            'review',
            'purchase_date',
            'car_make',
            'car_model',
            'car_year'
        ];

        const missingFields = requiredFields.filter(
            field => data[field] === undefined || data[field] === null || data[field] === ''
        );

        if (missingFields.length > 0) {
            return res.status(400).json({
                error: 'Missing required fields',
                fields: missingFields
            });
        }

        const lastReview = await Reviews.findOne().sort({ id: -1 });
        const newId = lastReview ? lastReview.id + 1 : 1;

        const review = new Reviews({
            id: newId,
            name: String(data.name),
            dealership: Number(data.dealership),
            review: String(data.review),
            purchase: data.purchase === undefined ? true : Boolean(data.purchase),
            purchase_date: String(data.purchase_date),
            car_make: String(data.car_make),
            car_model: String(data.car_model),
            car_year: Number(data.car_year),
            sentiment: data.sentiment || undefined
        });

        const savedReview = await review.save();
        res.status(201).json(savedReview);
    } catch (error) {
        console.error('Error inserting review:', error);
        res.status(500).json({ error: 'Error inserting review' });
    }
});

// Start only after MongoDB is connected and seed data is available
async function startServer() {
    try {
        await mongoose.connect(mongoUrl, {
            dbName: 'dealershipsDB',
            serverSelectionTimeoutMS: 15000
        });

        console.log('Connected to MongoDB');

        // Populate only empty collections. Never delete existing reviews.
        const dealershipCount = await Dealerships.countDocuments();

        if (dealershipCount === 0) {
            await Dealerships.insertMany(dealershipsData.dealerships);
            console.log('Loaded dealership seed data');
        } else {
            console.log(`Dealership records already present: ${dealershipCount}`);
        }

        const reviewCount = await Reviews.countDocuments();

        if (reviewCount === 0) {
            await Reviews.insertMany(reviewsData.reviews);
            console.log('Loaded review seed data');
        } else {
            console.log(`Review records already present: ${reviewCount}`);
        }

        app.listen(port, '0.0.0.0', () => {
            console.log(`Server is running on http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Unable to start Node API:', error);
        process.exit(1);
    }
}

startServer();
