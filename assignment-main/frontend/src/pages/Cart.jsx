import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart, updateCartItem, removeFromCart } from '../services/api';
import { USER_ID } from '../App';
import './Cart.css';

function Cart() {
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const data = await getCart(USER_ID);
      setCart(data.cart);
      setTotal(data.total);
    } catch (error) {
      console.error('Failed to load cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (productId, newQuantity) => {
    try {
      const data = await updateCartItem(USER_ID, productId, newQuantity);
      await loadCart(); // Reload to get updated totals
    } catch (error) {
      console.error('Failed to update cart:', error);
    }
  };

  const handleRemove = async (productId) => {
    try {
      await removeFromCart(USER_ID, productId);
      await loadCart();
    } catch (error) {
      console.error('Failed to remove item:', error);
    }
  };

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p className="text-secondary mt-md">Loading cart...</p>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container fade-in">
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p className="text-secondary">Add some products to get started!</p>
          <button className="btn btn-primary btn-lg mt-lg" onClick={() => navigate('/')}>
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container fade-in">
      <div className="page-header">
        <h1>Shopping Cart</h1>
        <p className="text-secondary">Review your items before checkout</p>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {cart.map(item => (
            <div key={item.productId} className="cart-item card">
              <div className="cart-item-image">
                <div className="product-image-placeholder">
                  <span className="product-icon">📦</span>
                </div>
              </div>

              <div className="cart-item-details">
                <h3>{item.product.name}</h3>
                <p className="text-muted">${item.product.price.toFixed(2)} each</p>
              </div>

              <div className="cart-item-quantity">
                <button
                  className="quantity-btn"
                  onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                >
                  -
                </button>
                <span className="quantity-value">{item.quantity}</span>
                <button
                  className="quantity-btn"
                  onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                >
                  +
                </button>
              </div>

              <div className="cart-item-subtotal">
                <span className="subtotal-label">Subtotal</span>
                <span className="subtotal-value">${item.subtotal.toFixed(2)}</span>
              </div>

              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleRemove(item.productId)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="cart-summary card-glass">
          <h3>Order Summary</h3>
          
          <div className="summary-row">
            <span>Items</span>
            <span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </div>

          <div className="summary-row summary-total">
            <span>Total</span>
            <span className="total-amount">${total.toFixed(2)}</span>
          </div>

          <button className="btn btn-primary btn-lg" onClick={handleCheckout}>
            Proceed to Checkout
          </button>

          <button className="btn btn-outline mt-md" onClick={() => navigate('/')}>
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cart;
