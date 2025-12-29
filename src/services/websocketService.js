const { Server } = require('socket.io');
const analyticsService = require('./analyticsService');

class WebSocketService {
  constructor() {
    this.io = null;
    this.connectedUsers = new Map();
    this.rooms = new Map();
  }

  initialize(server) {
    this.io = new Server(server, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });

    this.setupEventHandlers();
    this.startRealTimeUpdates();
    
    console.log('✅ WebSocket service initialized');
  }

  setupEventHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`User connected: ${socket.id}`);
      
      // Store user connection
      this.connectedUsers.set(socket.id, {
        id: socket.id,
        connectedAt: new Date(),
        lastActivity: new Date(),
        currentRoom: null
      });

      // Handle user joining rooms
      socket.on('join-room', (roomName) => {
        socket.join(roomName);
        this.connectedUsers.get(socket.id).currentRoom = roomName;
        
        if (!this.rooms.has(roomName)) {
          this.rooms.set(roomName, new Set());
        }
        this.rooms.get(roomName).add(socket.id);
        
        socket.emit('room-joined', roomName);
        socket.to(roomName).emit('user-joined', { userId: socket.id });
      });

      // Handle real-time idea generation
      socket.on('generate-idea-realtime', async (data) => {
        try {
          socket.emit('idea-generation-started', { status: 'processing' });
          
          // Track event
          await analyticsService.trackEvent('idea_generation_started', {
            topic: data.topic,
            contentType: data.contentType,
            socketId: socket.id
          });

          // Simulate progress updates
          const progressSteps = [
            { step: 'analyzing-topic', progress: 25, message: 'Đang phân tích chủ đề...' },
            { step: 'generating-ideas', progress: 50, message: 'Đang tạo ý tưởng...' },
            { step: 'optimizing-content', progress: 75, message: 'Đang tối ưu nội dung...' },
            { step: 'finalizing', progress: 100, message: 'Hoàn thành!' }
          ];

          for (const step of progressSteps) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            socket.emit('idea-generation-progress', step);
          }

          // Here you would call your actual idea generation service
          socket.emit('idea-generation-complete', {
            ideas: [], // Your generated ideas
            status: 'completed'
          });

        } catch (error) {
          socket.emit('idea-generation-error', { error: error.message });
        }
      });

      // Handle collaborative editing
      socket.on('content-edit', (data) => {
        const user = this.connectedUsers.get(socket.id);
        if (user && user.currentRoom) {
          socket.to(user.currentRoom).emit('content-updated', {
            userId: socket.id,
            changes: data.changes,
            timestamp: new Date()
          });
        }
      });

      // Handle typing indicators
      socket.on('typing-start', (data) => {
        const user = this.connectedUsers.get(socket.id);
        if (user && user.currentRoom) {
          socket.to(user.currentRoom).emit('user-typing', {
            userId: socket.id,
            field: data.field
          });
        }
      });

      socket.on('typing-stop', (data) => {
        const user = this.connectedUsers.get(socket.id);
        if (user && user.currentRoom) {
          socket.to(user.currentRoom).emit('user-stopped-typing', {
            userId: socket.id,
            field: data.field
          });
        }
      });

      // Handle notifications
      socket.on('subscribe-notifications', (userId) => {
        socket.join(`notifications-${userId}`);
      });

      // Handle disconnect
      socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
        
        const user = this.connectedUsers.get(socket.id);
        if (user && user.currentRoom) {
          socket.to(user.currentRoom).emit('user-left', { userId: socket.id });
          
          const room = this.rooms.get(user.currentRoom);
          if (room) {
            room.delete(socket.id);
            if (room.size === 0) {
              this.rooms.delete(user.currentRoom);
            }
          }
        }
        
        this.connectedUsers.delete(socket.id);
      });
    });
  }

  startRealTimeUpdates() {
    // Send real-time analytics every 30 seconds
    setInterval(async () => {
      try {
        const metrics = await analyticsService.getRealTimeMetrics();
        this.io.emit('analytics-update', metrics);
      } catch (error) {
        console.error('Error sending real-time analytics:', error);
      }
    }, 30000);

    // Send system status every minute
    setInterval(() => {
      const systemStatus = {
        connectedUsers: this.connectedUsers.size,
        activeRooms: this.rooms.size,
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        timestamp: new Date()
      };
      
      this.io.emit('system-status', systemStatus);
    }, 60000);
  }

  // Public methods for other services to use
  sendNotification(userId, notification) {
    this.io.to(`notifications-${userId}`).emit('notification', {
      ...notification,
      timestamp: new Date()
    });
  }

  broadcastToRoom(roomName, event, data) {
    this.io.to(roomName).emit(event, data);
  }

  sendToUser(socketId, event, data) {
    this.io.to(socketId).emit(event, data);
  }

  broadcastSystemMessage(message, type = 'info') {
    this.io.emit('system-message', {
      message,
      type,
      timestamp: new Date()
    });
  }

  getConnectedUsers() {
    return Array.from(this.connectedUsers.values());
  }

  getRoomUsers(roomName) {
    const room = this.rooms.get(roomName);
    if (!room) return [];
    
    return Array.from(room).map(socketId => this.connectedUsers.get(socketId));
  }

  // Advanced features
  async startCollaborativeSession(sessionId, initiatorId) {
    const session = {
      id: sessionId,
      initiator: initiatorId,
      participants: new Set([initiatorId]),
      createdAt: new Date(),
      content: '',
      changes: []
    };

    // Store session data (in production, use Redis or database)
    this.collaborativeSessions = this.collaborativeSessions || new Map();
    this.collaborativeSessions.set(sessionId, session);

    // Notify initiator
    this.sendToUser(initiatorId, 'collaborative-session-created', {
      sessionId,
      joinUrl: `/collaborate/${sessionId}`
    });

    return session;
  }

  joinCollaborativeSession(sessionId, userId) {
    const session = this.collaborativeSessions?.get(sessionId);
    if (!session) {
      return { success: false, error: 'Session not found' };
    }

    session.participants.add(userId);
    
    // Notify all participants
    session.participants.forEach(participantId => {
      this.sendToUser(participantId, 'participant-joined', {
        sessionId,
        userId,
        totalParticipants: session.participants.size
      });
    });

    return { success: true, session };
  }

  // AI-powered features
  async suggestContentImprovements(content, userId) {
    // This would integrate with your AI service
    const suggestions = [
      { type: 'seo', message: 'Thêm từ khóa chính vào tiêu đề' },
      { type: 'readability', message: 'Chia đoạn văn dài thành các đoạn ngắn hơn' },
      { type: 'engagement', message: 'Thêm call-to-action ở cuối bài' }
    ];

    this.sendToUser(userId, 'content-suggestions', {
      suggestions,
      contentLength: content.length,
      timestamp: new Date()
    });
  }

  // Gamification features
  async updateUserProgress(userId, action) {
    const points = {
      'idea_generated': 10,
      'content_expanded': 20,
      'template_used': 15,
      'content_saved': 5,
      'seo_analyzed': 25
    };

    const earnedPoints = points[action] || 0;
    
    this.sendNotification(userId, {
      type: 'achievement',
      title: 'Điểm thưởng!',
      message: `Bạn vừa nhận được ${earnedPoints} điểm cho ${action}`,
      points: earnedPoints
    });

    // Check for badges/achievements
    await this.checkAchievements(userId);
  }

  async checkAchievements(userId) {
    // Sample achievement system
    const achievements = [
      { id: 'first_idea', name: 'Ý tưởng đầu tiên', condition: 'generated_1_idea' },
      { id: 'idea_master', name: 'Bậc thầy ý tưởng', condition: 'generated_100_ideas' },
      { id: 'seo_expert', name: 'Chuyên gia SEO', condition: 'analyzed_50_contents' }
    ];

    // This would check user's actual progress from database
    // For demo, randomly award achievements
    if (Math.random() > 0.8) {
      const randomAchievement = achievements[Math.floor(Math.random() * achievements.length)];
      
      this.sendNotification(userId, {
        type: 'achievement',
        title: 'Thành tựu mới!',
        message: `Chúc mừng! Bạn đã đạt được "${randomAchievement.name}"`,
        badge: randomAchievement.id
      });
    }
  }
}

module.exports = new WebSocketService();