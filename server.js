const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path'); // ✅ Add this line
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

app.use(cors({
  origin: ["https://nihonga-dashboard.netlify.app"],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.options("*", cors());
app.use(express.json());

// ✅ Serve static image files from uploads/
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/heros', require('./routes/heroRoutes'));
app.use('/api/collections', require('./routes/collectionRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
// Add this line with your other route imports
app.use('/api/stock', require('./routes/stockRoutes'));
app.use('/api/landing', require('./routes/landingRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/user', require('./routes/userRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/wishlist', require('./routes/wishlistRoutes'));



app.get('/', (req, res) => {
  res.send('✅ API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 API available at: http://localhost:${PORT}`);
});