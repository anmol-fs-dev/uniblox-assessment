# E-commerce Store API Documentation

## Base URL
```
http://localhost:3000/api
```

## Products API

### Get All Products
```http
GET /products
```

**Response:**
```json
{
  "success": true,
  "products": [
    {
      "id": "p1",
      "name": "Wireless Headphones",
      "price": 79.99,
      "image": "headphones.jpg",
      "description": "Premium wireless headphones with noise cancellation"
    }
  ]
}
```

### Get Product by ID
```http
GET /products/:id
```

**Response:**
```json
{
  "success": true,
  "product": {
    "id": "p1",
    "name": "Wireless Headphones",
    "price": 79.99,
    "image": "headphones.jpg",
    "description": "Premium wireless headphones with noise cancellation"
  }
}
```

---

## Cart API

### Get User Cart
```http
GET /cart/:userId
```

**Response:**
```json
{
  "success": true,
  "cart": [
    {
      "productId": "p1",
      "quantity": 2,
      "product": {
        "id": "p1",
        "name": "Wireless Headphones",
        "price": 79.99
      },
      "subtotal": 159.98
    }
  ],
  "total": 159.98,
  "itemCount": 2
}
```

### Add Item to Cart
```http
POST /cart/add
```

**Request Body:**
```json
{
  "userId": "user123",
  "productId": "p1",
  "quantity": 1
}
```

**Response:**
```json
{
  "success": true,
  "message": "Item added to cart",
  "cart": [...]
}
```

### Update Cart Item
```http
PUT /cart/update
```

**Request Body:**
```json
{
  "userId": "user123",
  "productId": "p1",
  "quantity": 3
}
```

**Response:**
```json
{
  "success": true,
  "message": "Cart updated",
  "cart": [...]
}
```

### Remove Item from Cart
```http
DELETE /cart/remove
```

**Request Body:**
```json
{
  "userId": "user123",
  "productId": "p1"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Item removed from cart",
  "cart": [...]
}
```

---

## Checkout API

### Process Checkout
```http
POST /checkout
```

**Request Body:**
```json
{
  "userId": "user123",
  "discountCode": "DISCOUNT-ABC123" // Optional
}
```

**Response (without discount code generation):**
```json
{
  "success": true,
  "message": "Order placed successfully",
  "order": {
    "orderId": "uuid-here",
    "items": [...],
    "subtotal": 159.98,
    "discount": 0,
    "total": 159.98,
    "discountApplied": false,
    "timestamp": "2024-01-01T00:00:00.000Z"
  },
  "generatedDiscountCode": null
}
```

**Response (with discount code generation - every 5th order):**
```json
{
  "success": true,
  "message": "Order placed successfully",
  "order": {...},
  "generatedDiscountCode": {
    "code": "DISCOUNT-XYZ789",
    "discountPercentage": 10,
    "message": "Congratulations! You've received a 10% discount code for your next order!"
  }
}
```

**Error Response (invalid discount code):**
```json
{
  "success": false,
  "message": "Invalid discount code"
}
```

---

## Admin API

### Get Statistics
```http
GET /admin/stats
```

**Response:**
```json
{
  "success": true,
  "statistics": {
    "totalOrders": 10,
    "totalItemsPurchased": 25,
    "totalPurchaseAmount": 1234.56,
    "totalDiscountAmount": 123.45,
    "discountCodes": [
      {
        "code": "DISCOUNT-ABC123",
        "used": true,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "usedAt": "2024-01-02T00:00:00.000Z",
        "orderId": "uuid-here",
        "discountPercentage": 10
      }
    ],
    "totalDiscountCodes": 2,
    "usedDiscountCodes": 1,
    "availableDiscountCodes": 1
  },
  "config": {
    "nthOrder": 5,
    "discountPercentage": 10,
    "description": "Every 5th order receives a 10% discount code"
  }
}
```

### Generate Discount Code (Manual)
```http
POST /admin/generate-code
```

**Response:**
```json
{
  "success": true,
  "message": "Discount code generated successfully",
  "discountCode": {
    "code": "DISCOUNT-ABC123",
    "discountPercentage": 10,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Get All Products (Admin)
```http
GET /admin/products
```

**Response:**
```json
{
  "success": true,
  "products": [...]
}
```

---

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

Common HTTP status codes:
- `200` - Success
- `400` - Bad Request (validation error)
- `404` - Not Found
- `500` - Internal Server Error

---

## Discount Code Logic

### Automatic Generation
- Discount codes are automatically generated on every **5th order**
- Each code provides a **10% discount** on the entire order
- Codes are single-use only

### Validation Rules
1. Code must exist in the system
2. Code must not have been used previously
3. Code applies to the entire order total

### Usage Flow
1. User completes 5th order → receives discount code
2. User adds items to cart
3. User enters discount code at checkout
4. System validates code
5. 10% discount applied to order total
6. Code marked as used and cannot be reused
