const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// In-memory user store (replace with database in production)
const users = new Map();

// Initialize with demo user
const initDemoUser = () => {
  const demoUser = {
    username: 'user',
    password: 'password'
  };
  const hashedPassword = bcrypt.hashSync(demoUser.password, 10);
  users.set(demoUser.username, {
    username: demoUser.username,
    password: hashedPassword,
    createdAt: new Date()
  });
  console.log('[AUTH] Demo user created (username: user, password: password)');
};

initDemoUser();

const register = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validation
    if (!username || username.trim() === '') {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Username is required'
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Password must be at least 6 characters'
      });
    }

    // Check if user exists
    if (users.has(username)) {
      return res.status(409).json({
        error: 'User Already Exists',
        message: `Username "${username}" is already taken`
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Store user
    users.set(username, {
      username,
      password: hashedPassword,
      createdAt: new Date()
    });

    // Generate JWT token
    const token = jwt.sign(
      { username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        username,
        createdAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('[AUTH] Registration error:', error);
    res.status(500).json({
      error: 'Registration Failed',
      message: error.message
    });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validation
    if (!username || !password) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Username and password are required'
      });
    }

    // Find user
    const user = users.get(username);

    if (!user) {
      return res.status(401).json({
        error: 'Authentication Failed',
        message: 'Invalid username or password'
      });
    }

    // Compare password
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        error: 'Authentication Failed',
        message: 'Invalid username or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        username,
        createdAt: user.createdAt.toISOString()
      }
    });

  } catch (error) {
    console.error('[AUTH] Login error:', error);
    res.status(500).json({
      error: 'Login Failed',
      message: error.message
    });
  }
};

const validateToken = (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        valid: false,
        message: 'No token provided'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    res.json({
      valid: true,
      user: decoded
    });

  } catch (error) {
    res.status(401).json({
      valid: false,
      message: 'Invalid or expired token'
    });
  }
};

module.exports = {
  register,
  login,
  validateToken
};
