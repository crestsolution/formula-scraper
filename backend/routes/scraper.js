const express = require('express');
const scraperController = require('../controllers/scraperController');
const { verifyToken } = require('../middleware/auth');
const { scrapeRateLimiter } = require('../middleware/rateLimiter');
const { cacheMiddleware } = require('../middleware/cache');

const router = express.Router();

// Scrape endpoint with authentication, rate limiting, and caching
router.post(
  '/scrape',
  verifyToken,
  scrapeRateLimiter,
  cacheMiddleware,
  scraperController.scrapeFormula
);

// Scraper status endpoint
router.get('/scraper/status', scraperController.getScraperStatus);

module.exports = router;
