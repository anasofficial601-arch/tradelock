const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
    origin: [
        'https://tradelock-73785.web.app',
        'http://localhost:5173',
        'http://localhost:5000'
    ],
    credentials: true
}));
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch((err) => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/habits', require('./routes/habitRoutes'));
app.use('/api/trades', require('./routes/tradeRoutes'));
app.use('/api/journal', require('./routes/journalRoutes'));
app.use('/api/import', require('./routes/importRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/waitlist', require('./routes/waitlistRoutes'));

app.get('/', (req, res) => {
    res.send('API is running successfully.');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
