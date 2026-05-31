const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 30, // 30 requests per window
  message: {
    error: 'Too Many Requests',
    message: 'You have exceeded the rate limit. Please try again later.',
    retryAfter: 'Rate limit will reset after 15 minutes'
  },
  standardHeaders: true, // Return rate limit info in RateLimit-* headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/health';
  }
});

const scrapeRateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 30,
  keyGenerator: (req, res) => {
    // Rate limit by user (from JWT) or IP address
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return decoded.username;
      } catch (e) {
        return req.ip;
      }
    }
    return req.ip;
  },
  message: {
    error: 'Too Many Requests',
    message: 'You have exceeded the rate limit for scraping. Please try again later.',
    retryAfter: 'Rate limit will reset after 15 minutes'
  }
});

module.exports = {
  limiter,
  scrapeRateLimiter
};
