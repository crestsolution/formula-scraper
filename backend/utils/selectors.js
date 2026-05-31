// CSS Selectors for pharmacompass.com
// These selectors are optimized for pharmacompass.com structure
// Update these if the website structure changes

const SELECTORS = {
  // Search results container
  resultsContainer: 'div.search-results, div[data-testid="search-results"], div.product-list',
  
  // Individual product item
  productItem: 'div.product-item, div.product-card, a.product-link, div[data-product]',
  
  // Product details
  productName: [
    'h2.product-name',
    'h3.product-title',
    'div.title',
    'a.product-name',
    'span.product-name',
    'div[data-testid="product-name"]'
  ],
  
  manufacturer: [
    'div.manufacturer',
    'span.brand',
    'div.company',
    'span.supplier-name',
    'a.supplier'
  ],
  
  price: [
    'div.price',
    'span.price',
    'div.cost',
    'span.amount',
    'div[data-testid="price"]'
  ],
  
  quantity: [
    'div.quantity',
    'span.pack-size',
    'div.package',
    'span.unit',
    'div.qty'
  ],
  
  description: [
    'div.description',
    'p.details',
    'div.product-description',
    'span.info'
  ],
  
  productUrl: [
    'a.product-link',
    'a.product-name',
    'div.product-item a'
  ]
};

// Alternative selectors if primary ones don't work
const FALLBACK_SELECTORS = {
  productItem: 'div[class*="product"], div[class*="item"]',
  productName: 'h2, h3, .name, [data-name]',
  manufacturer: '.brand, .manufacturer, .company',
  price: '.price, [data-price], .cost',
  quantity: '.quantity, .qty, [data-qty]'
};

// XPath selectors for complex queries
const XPATH_SELECTORS = {
  productsByText: "//div[contains(@class, 'product') or contains(@class, 'item')]",
  priceByText: "//*[contains(text(), '$') or contains(text(), '₹') or contains(text(), '€')]"
};

module.exports = {
  SELECTORS,
  FALLBACK_SELECTORS,
  XPATH_SELECTORS
};
