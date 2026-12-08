const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const User = require('./models/User');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const swapRoutes = require('./routes/swaps');
const skillRoutes = require('./routes/skills');
const matchingRoutes = require('./routes/matching');
const cyclesRoutes = require('./routes/cycles');
const chatRoutes = require('./routes/chat');
const platformMessageRoutes = require('./routes/platformMessages');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

const notificationNamespace = io.of('/notifications');
notificationNamespace.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth && socket.handshake.auth.token;
    if (!token || !process.env.JWT_SECRET) {
      return next(new Error('Unauthorized'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.userId === 'admin' && decoded.isAdmin) {
      return next(new Error('Unauthorized'));
    }

    const user = await User.findById(decoded.userId).select('_id isBanned');
    if (!user || user.isBanned) {
      return next(new Error('Unauthorized'));
    }

    socket.data.userId = user._id.toString();
    next();
  } catch (error) {
    next(new Error('Unauthorized'));
  }
});

app.set('notificationNamespace', notificationNamespace);

// Fix: Trust proxy for rate limiting (prevents X-Forwarded-For warning)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files for profile photos
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/swaps', swapRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/matching', matchingRoutes);
app.use('/api/cycles', cyclesRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/platform-messages', platformMessageRoutes);

// Socket.IO
io.on('connection', (socket) => {
  console.log('User connected to chat:', socket.id);

  socket.on('joinSwap', (swapId) => {
    socket.join(`swap-${swapId}`);
    console.log(`Socket ${socket.id} joined swap-${swapId}`);
  });

  socket.on('sendMessage', (data) => {
    const { swapId, message } = data;

    socket.to(`swap-${swapId}`).emit('newMessage', {
      message,
      sender: 'other'
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected from chat:', socket.id);
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Skill Swap Platform API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/skillswap')
  .then(() => {
    console.log('Connected to MongoDB');
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  }); 