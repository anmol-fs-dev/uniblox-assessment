import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart, checkout } from '../services/api';
import { USER_ID } from '../App';
import './Checkout.css';

function Checkout() {
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [discountCode, setDiscountCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const data = await getCart(USER_ID);
      
      if (data.cart.length === 0) {
        navigate('/cart');
        return;
      }
      
      setCart(data.cart);
      setTotal(data.total);
    } catch (error) {
      console.error('Failed to load cart:', error);
      setError('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setProcessing(true);
    setError(null);

    try {
      const result = await checkout(USER_ID, discountCode || null);
      setOrderDetails(result);
      setOrderComplete(true);
    } catch (error) {
      console.error('Checkout failed:', error);
      setError(error.response?.data?.message || 'Checkout failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p className="text-secondary mt-md">Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (orderComplete) {
    return (
      <div className="container fade-in">
        <div className="order-success">
          <div className="success-icon">✅</div>
          <h1>Order Placed Successfully!</h1>
          <p className="text-secondary">Thank you for your purchase</p>

          <div className="order-summary-card card-glass">
            <h3>Order Details</h3>
            
            <div className="order-info">
              <div className="info-row">
                <span>Order ID</span>
                <span className="text-primary-color">{orderDetails.order.orderId}</span>
              </div>
              
              <div className="info-row">
                <span>Subtotal</span>
                <span>${orderDetails.order.subtotal.toFixed(2)}</span>
              </div>
              
              {orderDetails.order.discountApplied && (
                <div className="info-row text-success">
                  <span>Discount</span>
                  <span>-${orderDetails.order.discount.toFixed(2)}</span>
                </div>
              )}
              
              <div className="info-row total-row">
                <span>Total Paid</span>
                <span className="total-amount">${orderDetails.order.total.toFixed(2)}</span>
              </div>
            </div>

            {orderDetails.generatedDiscountCode && (
              <div className="discount-reward alert-success">
                <h4>🎉 Congratulations!</h4>
                <p>{orderDetails.generatedDiscountCode.message}</p>
                <div className="discount-code-display">
                  <code>{orderDetails.generatedDiscountCode.code}</code>
                </div>
                <p className="text-muted">Use this code on your next order for {orderDetails.generatedDiscountCode.discountPercentage}% off!</p>
              </div>
            )}
          </div>

          <div className="order-actions">
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/')}>
              Continue Shopping
            </button>
            <button className="btn btn-outline" onClick={() => navigate('/admin')}>
              View Admin Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container fade-in">
      <div className="page-header">
        <h1>Checkout</h1>
        <p className="text-secondary">Complete your order</p>
      </div>

      <div className="checkout-layout">
        <div className="checkout-form-section">
          <div className="card">
            <h3>Order Items</h3>
            <div className="order-items">
              {cart.map(item => (
                <div key={item.productId} className="order-item">
                  <div className="item-info">
                    <span className="item-name">{item.product.name}</span>
                    <span className="item-quantity">× {item.quantity}</span>
                  </div>
                  <span className="item-price">${item.subtotal.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleCheckout} className="card mt-lg">
            <h3>Discount Code</h3>
            <p className="text-muted mb-md">Have a discount code? Enter it below</p>
            
            {error && (
              <div className="alert alert-error">
                {error}
              </div>
            )}

            <div className="form-group">
              <input
                type="text"
                className="input"
                placeholder="Enter discount code"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
              />
            </div>

            <button
              type="submit"
              className="btn btn-success btn-lg"
              disabled={processing}
            >
              {processing ? 'Processing...' : 'Place Order'}
            </button>
          </form>
        </div>

        <div className="checkout-summary card-glass">
          <h3>Order Summary</h3>
          
          <div className="summary-row">
            <span>Items</span>
            <span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <div className="summary-row summary-total">
            <span>Total</span>
            <span className="total-amount">${total.toFixed(2)}</span>
          </div>

          <div className="checkout-info">
            <p className="text-muted">💡 Every 5th order receives a 10% discount code!</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
