const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

// 1. Imports
const habitRoutes = require('./routes/habitRoutes');
const tradeRoutes = require('./routes/tradeRoutes');
const journalRoutes = require('./routes/journalRoutes');
const importRoutes = require('./routes/importRoutes');
const userRoutes = require('./routes/userRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const waitlistRoutes = require('./routes/waitlistRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const blogRoutes = require('./routes/blogRoutes');

dotenv.config();

const app = express();

app.use((req, res, next) => {
    console.log(`📡 Incoming Request: ${req.method} ${req.url}`);
    next();
});

const allowedOrigins = [
    'https://tradelockos.com',
    'https://www.tradelockos.com',
    'http://localhost:5173'
];

// 2. Middlewares
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) === -1) {
            return callback(new Error('CORS block: ' + origin), false);
        }
        return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// 3. API Route Mounting (MUST BE ABOVE EVERYTHING ELSE)
app.use('/api/users', userRoutes);
app.use('/api/trades', tradeRoutes);
app.use('/api/journal', journalRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/import', importRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/waitlist', waitlistRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/blog', blogRoutes);

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch((err) => console.error('MongoDB connection error:', err));

// 5. Catch-all / Status Route (MUST BE AT THE VERY BOTTOM)
app.get('/', (req, res) => {
    res.send('Tradelock API is live and healthy.');
});

// Error handling middleware
app.use((req, res) => {
    console.log('404 triggered for:', req.originalUrl);
    res.status(404).json({ message: "Route not found on server" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
