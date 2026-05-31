const express = require('express');
const authController = require('../controllers/authController');
const { limiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Apply rate limiting to auth routes
router.use(limiter);

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/validate', authController.validateToken);

module.exports = router;
