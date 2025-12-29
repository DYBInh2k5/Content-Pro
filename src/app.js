const express = require('express');
const http = require('http');
const cors = require('cors');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
require('dotenv').config();

// Import services
const databaseConfig = require('./config/database');
const websocketService = require('./services/websocketService');
const analyticsService = require('./services/analyticsService');

// Import routes
const contentRoutes = require('./routes/contentRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const advancedContentRoutes = require('./routes/advancedContentRoutes');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 8080;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "ws:", "wss:"]
    }
  }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  }
});
app.use('/api/', limiter);

// Middleware
app.use(compression());
app.use(morgan('combined'));
app.use(cors({
  origin: process.env.CORS_ORIGIN || "*",
  credentials: true
}));
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static('public'));

// Request timing middleware
app.use((req, res, next) => {
  req.startTime = Date.now();
  next();
});

// Analytics middleware
app.use(async (req, res, next) => {
  if (process.env.ANALYTICS_ENABLED === 'true') {
    try {
      await analyticsService.trackEvent('page_view', {
        path: req.path,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  }
  next();
});

// Routes
app.use('/api/content', contentRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/advanced', advancedContentRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/../public/index.html');
});

// Health check with detailed system info
app.get('/health', (req, res) => {
  const healthCheck = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    message: 'Content Automation System Pro đang hoạt động',
    version: require('../package.json').version,
    environment: process.env.NODE_ENV,
    services: {
      database: databaseConfig.getMongoConnection() ? 'connected' : 'disconnected',
      redis: databaseConfig.getRedisClient() ? 'connected' : 'disconnected',
      websocket: websocketService ? 'active' : 'inactive'
    },
    memory: process.memoryUsage(),
    cpu: process.cpuUsage()
  };

  res.json(healthCheck);
});

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  const apiDocs = {
    title: 'Content Automation System API',
    version: '2.0.0',
    description: 'Advanced content generation and analytics API',
    endpoints: {
      content: {
        'POST /api/content/generate-ideas': 'Generate content ideas',
        'POST /api/content/expand-idea': 'Expand idea to full content',
        'POST /api/content/analyze-seo': 'Analyze SEO metrics',
        'POST /api/content/generate-from-template': 'Generate from template',
        'GET /api/content/templates': 'Get available templates',
        'GET /api/content/saved-ideas': 'Get saved ideas'
      },
      analytics: {
        'GET /api/analytics/dashboard': 'Get dashboard metrics',
        'GET /api/analytics/realtime': 'Get real-time metrics',
        'POST /api/analytics/track': 'Track custom event',
        'POST /api/analytics/report': 'Generate analytics report',
        'POST /api/analytics/analyze-content': 'Analyze content quality'
      }
    },
    websocket: {
      events: [
        'join-room', 'generate-idea-realtime', 'content-edit',
        'typing-start', 'typing-stop', 'subscribe-notifications'
      ]
    }
  };

  res.json(apiDocs);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Track error
  if (process.env.ANALYTICS_ENABLED === 'true') {
    analyticsService.trackEvent('error', {
      message: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method
    }).catch(console.error);
  }

  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    availableEndpoints: [
      '/api/content/*',
      '/api/analytics/*',
      '/health',
      '/api/docs'
    ]
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  
  server.close(async () => {
    console.log('HTTP server closed');
    
    try {
      await databaseConfig.closeConnections();
      console.log('Database connections closed');
    } catch (error) {
      console.error('Error closing database connections:', error);
    }
    
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  
  server.close(async () => {
    console.log('HTTP server closed');
    
    try {
      await databaseConfig.closeConnections();
      console.log('Database connections closed');
    } catch (error) {
      console.error('Error closing database connections:', error);
    }
    
    process.exit(0);
  });
});

// Initialize services and start server
async function startServer() {
  try {
    // Initialize database connections
    await databaseConfig.initialize();
    
    // Initialize WebSocket if enabled
    if (process.env.ENABLE_WEBSOCKET === 'true') {
      websocketService.initialize(server);
    }
    
    // Start server
    server.listen(PORT, () => {
      console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
      console.log(`📝 Content Automation System Pro v2.0 đã sẵn sàng!`);
      console.log(`🔧 Environment: ${process.env.NODE_ENV}`);
      console.log(`📊 Analytics: ${process.env.ANALYTICS_ENABLED === 'true' ? 'Enabled' : 'Disabled'}`);
      console.log(`🌐 WebSocket: ${process.env.ENABLE_WEBSOCKET === 'true' ? 'Enabled' : 'Disabled'}`);
      console.log(`📚 API Docs: http://localhost:${PORT}/api/docs`);
    });
    
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();

module.exports = app;