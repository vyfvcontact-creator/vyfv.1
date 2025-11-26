import fs from 'fs/promises';
import { existsSync } from 'fs';
import config from '../config.js';

class UserManager {
  constructor() {
    this.users = [];
    this.cache = new Map();
    this.cacheExpiry = new Map();
    this.filePath = config.dbPath;
    this.initializeAsync();
  }

  async initializeAsync() {
    try {
      await this.loadUsers();
    } catch (error) {
      console.error('Error initializing UserManager:', error);
    }
  }

  // Load users from JSON file
  async loadUsers() {
    try {
      if (!existsSync(this.filePath)) {
        this.users = [];
        return;
      }
      const data = await fs.readFile(this.filePath, 'utf-8');
      const parsed = JSON.parse(data);
      this.users = parsed.users || [];
    } catch (error) {
      console.error('Error loading users:', error);
      this.users = [];
    }
  }

  // Save users to JSON file
  async saveUsers() {
    try {
      const data = {
        users: this.users,
        stats: {
          totalUsers: this.users.length,
          lastUpdated: new Date().toISOString(),
        },
      };
      await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
      this.cache.clear();
      this.cacheExpiry.clear();
    } catch (error) {
      console.error('Error saving users:', error);
    }
  }

  // Generate unique user ID
  generateUserId() {
    return `YF_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Add new user
  async addUser(phoneNumber, name = 'Unknown') {
    const existingUser = this.users.find((u) => u.phoneNumber === phoneNumber);

    if (existingUser) {
      return existingUser;
    }

    const newUser = {
      id: this.generateUserId(),
      phoneNumber,
      name,
      joinedAt: new Date().toISOString(),
      lastInteraction: new Date().toISOString(),
      messageCount: 0,
      isBlacklisted: false,
      isMuted: false,
      language: 'ar',
      messageHistory: [],
    };

    this.users.push(newUser);
    await this.saveUsers();
    return newUser;
  }

  // Get user by phone number
  async getUser(phoneNumber) {
    // Check cache first
    if (config.cacheEnabled) {
      const cacheKey = `user_${phoneNumber}`;
      if (this.cache.has(cacheKey)) {
        const expiry = this.cacheExpiry.get(cacheKey);
        if (expiry && Date.now() < expiry) {
          return this.cache.get(cacheKey);
        }
        this.cache.delete(cacheKey);
        this.cacheExpiry.delete(cacheKey);
      }
    }

    let user = this.users.find((u) => u.phoneNumber === phoneNumber);

    if (!user) {
      user = await this.addUser(phoneNumber);
    }

    // Set cache
    if (config.cacheEnabled) {
      const cacheKey = `user_${phoneNumber}`;
      this.cache.set(cacheKey, user);
      this.cacheExpiry.set(cacheKey, Date.now() + config.cacheTTL);
    }

    return user;
  }

  // Get user by ID
  async getUserById(userId) {
    const user = this.users.find((u) => u.id === userId);
    return user || null;
  }

  // Update user information
  async updateUser(phoneNumber, updates) {
    const user = this.users.find((u) => u.phoneNumber === phoneNumber);
    if (!user) return null;

    Object.assign(user, updates, {
      lastInteraction: new Date().toISOString(),
    });

    if (config.cacheEnabled) {
      this.cache.delete(`user_${phoneNumber}`);
      this.cacheExpiry.delete(`user_${phoneNumber}`);
    }

    await this.saveUsers();
    return user;
  }

  // Add message to user history
  async addMessageToHistory(phoneNumber, message, type = 'received') {
    const user = await this.getUser(phoneNumber);
    if (!user) return;

    const messageEntry = {
      type,
      content: message,
      timestamp: new Date().toISOString(),
    };

    if (!user.messageHistory) {
      user.messageHistory = [];
    }

    user.messageHistory.push(messageEntry);

    // Keep only last 100 messages
    if (user.messageHistory.length > 100) {
      user.messageHistory = user.messageHistory.slice(-100);
    }

    user.messageCount = (user.messageCount || 0) + 1;

    await this.updateUser(phoneNumber, {
      messageHistory: user.messageHistory,
      messageCount: user.messageCount,
    });
  }

  // Get user information for display
  async getUserInfo(phoneNumber) {
    const user = await this.getUser(phoneNumber);
    return {
      id: user.id,
      name: user.name,
      phone: user.phoneNumber,
      joinedAt: user.joinedAt,
      lastSeen: user.lastInteraction,
      messages: user.messageCount,
      language: user.language,
      status: user.isBlacklisted ? 'Blacklisted' : user.isMuted ? 'Muted' : 'Active',
    };
  }

  // Mute user
  async muteUser(phoneNumber, duration = null) {
    const user = await this.updateUser(phoneNumber, {
      isMuted: true,
      mutedUntil: duration ? Date.now() + duration : null,
    });
    return user;
  }

  // Unmute user
  async unmuteUser(phoneNumber) {
    const user = await this.updateUser(phoneNumber, {
      isMuted: false,
      mutedUntil: null,
    });
    return user;
  }

  // Blacklist user
  async blacklistUser(phoneNumber) {
    const user = await this.updateUser(phoneNumber, {
      isBlacklisted: true,
    });
    return user;
  }

  // Whitelist user
  async whitelistUser(phoneNumber) {
    const user = await this.updateUser(phoneNumber, {
      isBlacklisted: false,
    });
    return user;
  }

  // Get all users
  async getAllUsers() {
    return this.users;
  }

  // Clear all users
  async clearAllUsers() {
    this.users = [];
    this.cache.clear();
    this.cacheExpiry.clear();
    await this.saveUsers();
  }

  // Search users
  async searchUsers(query) {
    const lowerQuery = query.toLowerCase();
    return this.users.filter(
      (u) =>
        u.name.toLowerCase().includes(lowerQuery) ||
        u.phoneNumber.includes(lowerQuery) ||
        u.id.includes(query)
    );
  }

  // Get statistics
  getStats() {
    return {
      totalUsers: this.users.length,
      totalMessages: this.users.reduce((sum, u) => sum + (u.messageCount || 0), 0),
      activeUsers: this.users.filter((u) => !u.isMuted && !u.isBlacklisted).length,
      mutedUsers: this.users.filter((u) => u.isMuted).length,
      blacklistedUsers: this.users.filter((u) => u.isBlacklisted).length,
    };
  }
}

export default new UserManager();
