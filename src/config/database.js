const mongoose = require('mongoose');
const redis = require('redis');

class DatabaseConfig {
  constructor() {
    this.mongoConnection = null;
    this.redisClient = null;
  }

  async connectMongoDB() {
    try {
      const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/content_automation';
      this.mongoConnection = await mongoose.connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('✅ MongoDB connected successfully');
      return this.mongoConnection;
    } catch (error) {
      console.log('⚠️ MongoDB connection failed, using file storage:', error.message);
      return null;
    }
  }

  async connectRedis() {
    try {
      this.redisClient = redis.createClient({
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD || undefined
      });

      this.redisClient.on('error', (err) => {
        console.log('⚠️ Redis connection error:', err.message);
      });

      this.redisClient.on('connect', () => {
        console.log('✅ Redis connected successfully');
      });

      await this.redisClient.connect();
      return this.redisClient;
    } catch (error) {
      console.log('⚠️ Redis connection failed, caching disabled:', error.message);
      return null;
    }
  }

  async initialize() {
    await Promise.all([
      this.connectMongoDB(),
      this.connectRedis()
    ]);
  }

  getRedisClient() {
    return this.redisClient;
  }

  getMongoConnection() {
    return this.mongoConnection;
  }

  async closeConnections() {
    if (this.mongoConnection) {
      await mongoose.disconnect();
    }
    if (this.redisClient) {
      await this.redisClient.quit();
    }
  }
}

module.exports = new DatabaseConfig();