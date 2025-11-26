import config from '../config.js';

class SecurityManager {
  constructor() {
    this.blacklist = [];
    this.whitelist = [];
    this.adminList = [config.adminId];
    this.rateLimitMap = new Map();
  }

  // Check if user is admin
  isAdmin(userId) {
    return this.adminList.includes(userId);
  }

  // Check if user is blacklisted
  isBlacklisted(userId) {
    return this.blacklist.includes(userId);
  }

  // Check if user is whitelisted
  isWhitelisted(userId) {
    return this.whitelist.length === 0 || this.whitelist.includes(userId);
  }

  // Add to blacklist
  addToBlacklist(userId) {
    if (!this.blacklist.includes(userId)) {
      this.blacklist.push(userId);
      return true;
    }
    return false;
  }

  // Remove from blacklist
  removeFromBlacklist(userId) {
    const index = this.blacklist.indexOf(userId);
    if (index > -1) {
      this.blacklist.splice(index, 1);
      return true;
    }
    return false;
  }

  // Add to whitelist
  addToWhitelist(userId) {
    if (!this.whitelist.includes(userId)) {
      this.whitelist.push(userId);
      return true;
    }
    return false;
  }

  // Remove from whitelist
  removeFromWhitelist(userId) {
    const index = this.whitelist.indexOf(userId);
    if (index > -1) {
      this.whitelist.splice(index, 1);
      return true;
    }
    return false;
  }

  // Check rate limit
  checkRateLimit(userId) {
    if (!config.rateLimitEnabled) return true;

    const now = Date.now();
    const userKey = `ratelimit_${userId}`;

    if (!this.rateLimitMap.has(userKey)) {
      this.rateLimitMap.set(userKey, {
        count: 1,
        resetTime: now + config.rateLimitWindow,
      });
      return true;
    }

    const record = this.rateLimitMap.get(userKey);

    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + config.rateLimitWindow;
      return true;
    }

    if (record.count >= config.rateLimitMax) {
      return false;
    }

    record.count++;
    return true;
  }

  // Verify admin password
  verifyAdminPassword(password) {
    return password === config.adminPassword;
  }

  // Check permissions
  hasPermission(userId, permission) {
    if (this.isAdmin(userId)) return true;

    if (this.isBlacklisted(userId)) return false;

    if (this.whitelist.length > 0 && !this.isWhitelisted(userId)) return false;

    return true;
  }

  // Get security status
  getSecurityStatus(userId) {
    return {
      isAdmin: this.isAdmin(userId),
      isBlacklisted: this.isBlacklisted(userId),
      isWhitelisted: this.isWhitelisted(userId),
      hasPermission: this.hasPermission(userId),
      rateLimited: !this.checkRateLimit(userId),
    };
  }

  // Clear rate limits
  clearRateLimits() {
    this.rateLimitMap.clear();
  }

  // Get blacklist
  getBlacklist() {
    return this.blacklist;
  }

  // Get whitelist
  getWhitelist() {
    return this.whitelist;
  }

  // Get admin list
  getAdminList() {
    return this.adminList;
  }

  // Add admin
  addAdmin(userId) {
    if (!this.adminList.includes(userId)) {
      this.adminList.push(userId);
      return true;
    }
    return false;
  }

  // Remove admin
  removeAdmin(userId) {
    const index = this.adminList.indexOf(userId);
    if (index > -1 && userId !== config.adminId) {
      this.adminList.splice(index, 1);
      return true;
    }
    return false;
  }
}

export default new SecurityManager();
