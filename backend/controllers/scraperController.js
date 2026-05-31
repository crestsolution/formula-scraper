const puppeteer = require('puppeteer');
const { SELECTORS, FALLBACK_SELECTORS } = require('../utils/selectors');

let browser = null;

// Initialize browser
async function initBrowser() {
  if (!browser) {
    console.log('[PUPPETEER] Initializing browser...');
    browser = await puppeteer.launch({
      headless: process.env.PUPPETEER_HEADLESS !== 'false',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu'
      ]
    });
  }
  return browser;
}

// Close browser
async function closeBrowser() {
  if (browser) {
    await browser.close();
    browser = null;
    console.log('[PUPPETEER] Browser closed');
  }
}

const scrapeFormula = async (req, res) => {
  const { formulaName } = req.body;

  if (!formulaName || formulaName.trim() === '') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Formula name is required'
    });
  }

  let page = null;

  try {
    // Initialize browser
    const browser = await initBrowser();
    page = await browser.newPage();

    // Set viewport and user agent
    await page.setViewport({ width: 1920, height: 1080 });
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    );

    // Set timeout
    const timeout = parseInt(process.env.API_TIMEOUT) || 30000;
    page.setDefaultTimeout(timeout);
    page.setDefaultNavigationTimeout(timeout);

    // Construct search URL
    const searchUrl = `${process.env.TARGET_SITE || 'https://www.pharmacompass.com'}/search?q=${encodeURIComponent(formulaName)}`;

    console.log(`[SCRAPER] Navigating to: ${searchUrl}`);

    // Navigate to page
    await page.goto(searchUrl, { waitUntil: 'networkidle2' });

    // Wait for product container to load
    const containerSelector = SELECTORS.resultsContainer;
    await page.waitForSelector(containerSelector, { timeout: 5000 }).catch(() => {
      console.log('[SCRAPER] Container selector not found, proceeding anyway');
    });

    // Scroll to load lazy-loaded content
    await page.evaluate(() => {
      window.scrollBy(0, window.innerHeight);
    });

    // Wait for images to load
    await page.waitForTimeout(1000);

    // Extract product data
    const products = await page.evaluate((selectors) => {
      const results = [];
      const items = document.querySelectorAll(
        selectors.productItem || 'div.product-item, div.product-card, a.product-link'
      );

      items.forEach((item) => {
        try {
          const product = extractProductData(item, selectors);
          if (product.name && product.name !== 'N/A') {
            results.push(product);
          }
        } catch (e) {
          console.error('Error extracting product:', e);
        }
      });

      return results;

      // Helper function to extract product data
      function extractProductData(element, selectors) {
        const getText = (element, selectors) => {
          if (typeof selectors === 'string') {
            return element.querySelector(selectors)?.textContent.trim() || 'N/A';
          }
          
          if (Array.isArray(selectors)) {
            for (let selector of selectors) {
              const el = element.querySelector(selector);
              if (el && el.textContent.trim()) {
                return el.textContent.trim();
              }
            }
          }
          
          return 'N/A';
        };

        const getUrl = (element, selectors) => {
          if (Array.isArray(selectors)) {
            for (let selector of selectors) {
              const el = element.querySelector(selector);
              if (el && el.href) {
                return el.href;
              }
            }
          }
          return '#';
        };

        return {
          name: getText(element, selectors.productName),
          manufacturer: getText(element, selectors.manufacturer),
          price: getText(element, selectors.price),
          quantity: getText(element, selectors.quantity),
          description: getText(element, selectors.description),
          url: getUrl(element, selectors.productUrl)
        };
      }
    }, SELECTORS);

    // Clean up results
    const cleanedProducts = products
      .filter(p => p.name && p.name !== 'N/A')
      .slice(0, 50); // Limit to 50 results

    if (cleanedProducts.length === 0) {
      return res.json({
        success: true,
        message: `No products found for "${formulaName}". The website structure may have changed.`,
        data: [],
        suggestion: 'Try different keywords or check if pharmacompass.com is accessible'
      });
    }

    res.json({
      success: true,
      message: `Found ${cleanedProducts.length} products for "${formulaName}"`,
      data: cleanedProducts,
      searchTerm: formulaName,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('[SCRAPER] Error:', error.message);

    let errorMessage = 'Failed to scrape data';
    let statusCode = 500;

    if (error.name === 'TimeoutError') {
      errorMessage = 'Request timeout. The website took too long to respond.';
      statusCode = 504;
    } else if (error.message.includes('net::ERR_FAILED')) {
      errorMessage = 'Failed to connect to pharmacompass.com. Check your internet connection.';
      statusCode = 503;
    } else if (error.message.includes('net::ERR_NAME_NOT_RESOLVED')) {
      errorMessage = 'Cannot reach pharmacompass.com. The domain may be unavailable.';
      statusCode = 503;
    }

    res.status(statusCode).json({
      error: 'Scraping Failed',
      message: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });

  } finally {
    if (page) {
      await page.close();
    }
  }
};

// Health check for Puppeteer
const getScraperStatus = async (req, res) => {
  try {
    const browserInstance = await initBrowser();
    const version = await browserInstance.version();

    res.json({
      status: 'Scraper is ready',
      puppeteerVersion: version,
      cacheEnabled: process.env.CACHE_ENABLED === 'true',
      rateLimitEnabled: true
    });
  } catch (error) {
    res.status(500).json({
      error: 'Scraper Status Error',
      message: error.message
    });
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('[PUPPETEER] Closing browser on SIGTERM');
  await closeBrowser();
});

process.on('SIGINT', async () => {
  console.log('[PUPPETEER] Closing browser on SIGINT');
  await closeBrowser();
});

module.exports = {
  scrapeFormula,
  getScraperStatus,
  initBrowser,
  closeBrowser
};
