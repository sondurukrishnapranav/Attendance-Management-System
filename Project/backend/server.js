const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// 1. Load Environment Variables FIRST
dotenv.config();

// 2. Connect to Database SECOND
connectDB();

const app = express();

// 3. Middleware
app.use(cors()); // Allows frontend to connect
app.use(express.json()); // Allows parsing of JSON body data

// 4. Routes
// Ensure these route files exist in your routes folder!
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));

// --- CRITICAL FIX: You were missing this line! ---
app.use('/api/manager', require('./routes/managerRoutes'));
// ------------------------------------------------

// 5. Basic Test Route
app.get('/', (req, res) => {
  res.send('API is running...');
});

// 6. Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});