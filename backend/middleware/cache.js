const NodeCache = require('node-cache');

const cache = new NodeCache({
  stdTTL: parseInt(process.env.CACHE_TTL) || 3600, // 1 hour default
  checkperiod: 600 // Check for expired keys every 10 minutes
});

const cacheMiddleware = (req, res, next) => {
  if (process.env.CACHE_ENABLED !== 'true') {
    return next();
  }

  if (req.method !== 'POST') {
    return next();
  }

  // Generate cache key from request body
  const cacheKey = `${req.path}:${JSON.stringify(req.body)}`;

  // Check if data exists in cache
  const cachedData = cache.get(cacheKey);

  if (cachedData) {
    console.log(`[CACHE] Hit for key: ${cacheKey}`);
    return res.json({
      ...cachedData,
      fromCache: true,
      message: cachedData.message + ' (cached)'
    });
  }

  // Store original res.json function
  const originalJson = res.json.bind(res);

  // Override res.json to cache the response
  res.json = function (data) {
    if (res.statusCode === 200 && data.success) {
      console.log(`[CACHE] Stored for key: ${cacheKey}`);
      cache.set(cacheKey, data);
    }
    return originalJson(data);
  };

  next();
};

const clearCache = (pattern = null) => {
  if (pattern) {
    const keys = cache.keys().filter(key => key.includes(pattern));
    keys.forEach(key => cache.del(key));
    console.log(`[CACHE] Cleared ${keys.length} entries matching pattern: ${pattern}`);
  } else {
    cache.flushAll();
    console.log('[CACHE] Cleared all cache');
  }
};

const getCacheStats = () => {
  return cache.getStats();
};

module.exports = {
  cacheMiddleware,
  cache,
  clearCache,
  getCacheStats
};
