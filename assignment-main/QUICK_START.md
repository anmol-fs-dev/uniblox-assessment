# Quick Start Guide

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 2. Start the Backend Server

```bash
cd backend
npm start
```

The backend server will start on `http://localhost:3000`

### 3. Start the Frontend Application

In a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:5173`

Open your browser and navigate to `http://localhost:5173`

---

## 🎯 Try It Out!

### User Flow
1. **Browse Products** - View the product catalog on the home page
2. **Add to Cart** - Click "Add to Cart" on any product
3. **View Cart** - Click "Cart" in the navigation
4. **Adjust Quantities** - Use +/- buttons to change quantities
5. **Checkout** - Click "Proceed to Checkout"
6. **Complete Order** - Click "Place Order"
7. **Get Discount Code** - Every 5th order receives a 10% discount code!

### Testing Discount Codes
1. Complete 5 orders to receive your first discount code
2. Copy the discount code shown after the 5th order
3. Add items to cart and proceed to checkout
4. Enter the discount code in the input field
5. Click "Place Order" to see the 10% discount applied!

### Admin Dashboard
1. Click "Admin" in the navigation
2. View comprehensive statistics:
   - Total orders
   - Items sold
   - Revenue
   - Discount codes
3. Manually generate discount codes using the button
4. See all discount codes with their status

---

## 🧪 Run Tests

```bash
cd backend
NODE_ENV=test npm test
```

Expected output: **41 tests passing**

---

## 📚 Documentation

- **README.md** - Complete project documentation
- **API_DOCUMENTATION.md** - Detailed API reference
- **walkthrough.md** - Implementation walkthrough

---

## 💡 Tips

- The application uses in-memory storage, so data resets when servers restart
- The demo user ID is `demo-user-123` (hardcoded for simplicity)
- Every 5th order generates a discount code automatically
- Discount codes are single-use only
- The UI is fully responsive - try it on mobile!

---

## ❓ Troubleshooting

**Port already in use?**
- Make sure no other applications are running on ports 3000 or 5173
- Change the port in `backend/server.js` or `frontend/vite.config.js`

**Dependencies not installing?**
- Make sure you have Node.js v16+ installed
- Try deleting `node_modules` and `package-lock.json`, then run `npm install` again

**Tests failing?**
- Make sure to run tests with `NODE_ENV=test npm test`
- Ensure no other server is running on port 3000

---

Enjoy exploring the e-commerce store! 🛍️
