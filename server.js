const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const fileUpload = require('express-fileupload');
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const keepAwake = require('./config/keepAwake');
const cleanTempFiles = require('./middleware/cleanTempFiles');
const liveUpdates = require('./utils/liveUpdates');
const visitorKey = require('./utils/visitorKey');

const app = express();

// Behind Render's proxy: use the visitor's own IP, so rate limits are per visitor
app.set('trust proxy', 1);

// Connect Database
connectDB();

// Security Middleware
app.use(helmet());
app.use(morgan('dev'));

// CORS — restrict to allowed origins
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
  : ['http://localhost:3000'];

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true
}));

// Health check for uptime pings. Sits before the rate limiter so pings are never blocked.
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    database: mongoose.connection.readyState === 1 ? 'connected' : 'not connected',
    uptimeSeconds: Math.round(process.uptime()),
  });
});

// Rate Limiting
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // a whole school's phones can share one internet address
  keyGenerator: visitorKey,
  message: { success: false, message: 'Too many requests, please try again later' }
});
app.use(generalLimiter);

// Body Parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Sanitize inputs against NoSQL injection

// File Upload
app.use(fileUpload({
  useTempFiles: true,
  tempFileDir: '/tmp/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB, for PDFs. Photos have their own 5MB limit
  defParamCharset: 'utf8', // keep Hindi file names readable
  abortOnLimit: true, // reject oversized files instead of cutting them short
}));
app.use(cleanTempFiles);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/images', require('./routes/images'));
app.use('/api/notices', require('./routes/notices'));
app.use('/api/documents', require('./routes/documents'));

// Health Check
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Backend API is running' });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Start Server with Graceful Shutdown
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  keepAwake();
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  liveUpdates.closeAll();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
