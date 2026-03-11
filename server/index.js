const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/seedlings', require('./routes/seedlingRoutes'));
app.use('/api/nurseries', require('./routes/nurseryRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/recommendations', require('./routes/recommendationRoutes'));

app.get('/', (req, res) => res.json({ message: 'SeedLink API running' }));

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/seedlink';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected');
    const { seedDatabase } = require('./seedData');
    await seedDatabase();
    app.listen(PORT, () => console.log(`Server on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB error:', err.message);
    app.listen(PORT, () => console.log(`Server on port ${PORT} (no DB)`));
  });
