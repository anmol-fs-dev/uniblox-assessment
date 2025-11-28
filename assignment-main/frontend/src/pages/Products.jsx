import { useState, useEffect } from 'react';
import { getProducts, addToCart } from '../services/api';
import { USER_ID } from '../App';
import './Products.css';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState({});
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data.products);
    } catch (error) {
      console.error('Failed to load products:', error);
      showNotification('Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId) => {
    setAddingToCart(prev => ({ ...prev, [productId]: true }));
    
    try {
      await addToCart(USER_ID, productId, 1);
      showNotification('Added to cart!', 'success');
    } catch (error) {
      console.error('Failed to add to cart:', error);
      showNotification('Failed to add to cart', 'error');
    } finally {
      setAddingToCart(prev => ({ ...prev, [productId]: false }));
    }
  };

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p className="text-secondary mt-md">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container fade-in">
      {notification && (
        <div className={`alert alert-${notification.type}`}>
          {notification.message}
        </div>
      )}

      <div className="page-header">
        <h1>Our Products</h1>
        <p className="text-secondary">Discover amazing products at great prices</p>
      </div>

      <div className="products-grid">
        {products.map(product => (
          <div key={product.id} className="product-card card">
            <div className="product-image">
              <div className="product-image-placeholder">
                <span className="product-icon">📦</span>
              </div>
            </div>
            
            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-description text-muted">{product.description}</p>
              
              <div className="product-footer">
                <div className="product-price">
                  <span className="price-label">Price</span>
                  <span className="price-value">${product.price.toFixed(2)}</span>
                </div>
                
                <button
                  className="btn btn-primary"
                  onClick={() => handleAddToCart(product.id)}
                  disabled={addingToCart[product.id]}
                >
                  {addingToCart[product.id] ? (
                    <>
                      <span className="pulse">Adding...</span>
                    </>
                  ) : (
                    <>
                      <span>🛒</span>
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Products;
