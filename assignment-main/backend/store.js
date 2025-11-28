/**
 * In-memory data store for the e-commerce application
 * Stores carts, orders, discount codes, and product catalog
 */

// Sample product catalog
const products = [
  { id: 'p1', name: 'Wireless Headphones', price: 79.99, image: 'headphones.jpg', description: 'Premium wireless headphones with noise cancellation' },
  { id: 'p2', name: 'Smart Watch', price: 199.99, image: 'watch.jpg', description: 'Fitness tracking smart watch with heart rate monitor' },
  { id: 'p3', name: 'Laptop Stand', price: 49.99, image: 'stand.jpg', description: 'Ergonomic aluminum laptop stand' },
  { id: 'p4', name: 'USB-C Hub', price: 39.99, image: 'hub.jpg', description: '7-in-1 USB-C hub with HDMI and card reader' },
  { id: 'p5', name: 'Mechanical Keyboard', price: 129.99, image: 'keyboard.jpg', description: 'RGB mechanical keyboard with blue switches' },
  { id: 'p6', name: 'Wireless Mouse', price: 59.99, image: 'mouse.jpg', description: 'Ergonomic wireless mouse with precision tracking' },
  { id: 'p7', name: 'Webcam HD', price: 89.99, image: 'webcam.jpg', description: '1080p HD webcam with auto-focus' },
  { id: 'p8', name: 'Phone Case', price: 24.99, image: 'case.jpg', description: 'Protective phone case with card holder' }
];

// User carts: Map of userId -> array of cart items
// Cart item structure: { productId, quantity }
const carts = new Map();

// Orders: Array of completed orders
// Order structure: { orderId, userId, items, total, discount, discountCode, timestamp }
const orders = [];

// Discount codes: Array of discount code objects
// Code structure: { code, used, createdAt, usedAt, orderId }
const discountCodes = [];

/**
 * Get all products
 */
export function getProducts() {
  return products;
}

/**
 * Get product by ID
 */
export function getProductById(productId) {
  return products.find(p => p.id === productId);
}

/**
 * Get user's cart
 */
export function getCart(userId) {
  if (!carts.has(userId)) {
    carts.set(userId, []);
  }
  return carts.get(userId);
}

/**
 * Add item to cart
 */
export function addToCart(userId, productId, quantity = 1) {
  const cart = getCart(userId);
  const existingItem = cart.find(item => item.productId === productId);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({ productId, quantity });
  }
  
  return cart;
}

/**
 * Update cart item quantity
 */
export function updateCartItem(userId, productId, quantity) {
  const cart = getCart(userId);
  const item = cart.find(item => item.productId === productId);
  
  if (item) {
    if (quantity <= 0) {
      // Remove item if quantity is 0 or negative
      return removeFromCart(userId, productId);
    }
    item.quantity = quantity;
  }
  
  return cart;
}

/**
 * Remove item from cart
 */
export function removeFromCart(userId, productId) {
  const cart = getCart(userId);
  const index = cart.findIndex(item => item.productId === productId);
  
  if (index !== -1) {
    cart.splice(index, 1);
  }
  
  return cart;
}

/**
 * Clear user's cart
 */
export function clearCart(userId) {
  carts.set(userId, []);
}

/**
 * Add a new order
 */
export function addOrder(order) {
  orders.push(order);
  return order;
}

/**
 * Get all orders
 */
export function getOrders() {
  return orders;
}

/**
 * Get order count
 */
export function getOrderCount() {
  return orders.length;
}

/**
 * Add discount code
 */
export function addDiscountCode(code) {
  discountCodes.push(code);
  return code;
}

/**
 * Get discount code by code string
 */
export function getDiscountCode(code) {
  return discountCodes.find(dc => dc.code === code);
}

/**
 * Get all discount codes
 */
export function getDiscountCodes() {
  return discountCodes;
}

/**
 * Mark discount code as used
 */
export function markDiscountCodeAsUsed(code, orderId) {
  const discountCode = getDiscountCode(code);
  if (discountCode) {
    discountCode.used = true;
    discountCode.usedAt = new Date().toISOString();
    discountCode.orderId = orderId;
  }
  return discountCode;
}

/**
 * Get statistics
 */
export function getStatistics() {
  const totalItemsPurchased = orders.reduce((sum, order) => {
    return sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
  }, 0);
  
  const totalPurchaseAmount = orders.reduce((sum, order) => sum + order.total, 0);
  
  const totalDiscountAmount = orders.reduce((sum, order) => sum + (order.discount || 0), 0);
  
  return {
    totalItemsPurchased,
    totalPurchaseAmount: parseFloat(totalPurchaseAmount.toFixed(2)),
    totalDiscountAmount: parseFloat(totalDiscountAmount.toFixed(2)),
    discountCodes: discountCodes,
    totalOrders: orders.length
  };
}

/**
 * Reset store (useful for testing)
 */
export function resetStore() {
  carts.clear();
  orders.length = 0;
  discountCodes.length = 0;
}
