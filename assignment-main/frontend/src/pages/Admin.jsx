import { useState, useEffect } from 'react';
import { getAdminStats, generateDiscountCode } from '../services/api';
import './Admin.css';

function Admin() {
  const [stats, setStats] = useState(null);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await getAdminStats();
      setStats(data.statistics);
      setConfig(data.config);
    } catch (error) {
      console.error('Failed to load statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCode = async () => {
    setGenerating(true);
    try {
      const result = await generateDiscountCode();
      showNotification(`Generated code: ${result.discountCode.code}`, 'success');
      await loadStats();
    } catch (error) {
      console.error('Failed to generate code:', error);
      showNotification('Failed to generate discount code', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p className="text-secondary mt-md">Loading statistics...</p>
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
        <h1>Admin Dashboard</h1>
        <p className="text-secondary">Store statistics and management</p>
      </div>

      {config && (
        <div className="alert alert-info">
          <strong>Discount Configuration:</strong> {config.description}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card card-glass">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalOrders}</div>
            <div className="stat-label">Total Orders</div>
          </div>
        </div>

        <div className="stat-card card-glass">
          <div className="stat-icon">🛒</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalItemsPurchased}</div>
            <div className="stat-label">Items Sold</div>
          </div>
        </div>

        <div className="stat-card card-glass">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <div className="stat-value">${stats.totalPurchaseAmount.toFixed(2)}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
        </div>

        <div className="stat-card card-glass">
          <div className="stat-icon">🎟️</div>
          <div className="stat-content">
            <div className="stat-value">${stats.totalDiscountAmount.toFixed(2)}</div>
            <div className="stat-label">Total Discounts</div>
          </div>
        </div>
      </div>

      <div className="admin-section">
        <div className="section-header">
          <h2>Discount Codes</h2>
          <button
            className="btn btn-primary"
            onClick={handleGenerateCode}
            disabled={generating}
          >
            {generating ? 'Generating...' : '+ Generate Code'}
          </button>
        </div>

        <div className="discount-stats">
          <div className="discount-stat">
            <span className="badge badge-primary">{stats.totalDiscountCodes}</span>
            <span className="text-secondary">Total Codes</span>
          </div>
          <div className="discount-stat">
            <span className="badge badge-success">{stats.availableDiscountCodes}</span>
            <span className="text-secondary">Available</span>
          </div>
          <div className="discount-stat">
            <span className="badge badge-warning">{stats.usedDiscountCodes}</span>
            <span className="text-secondary">Used</span>
          </div>
        </div>

        {stats.discountCodes.length === 0 ? (
          <div className="empty-state card">
            <p className="text-muted">No discount codes generated yet</p>
          </div>
        ) : (
          <div className="discount-codes-table">
            <table className="table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Used At</th>
                  <th>Order ID</th>
                </tr>
              </thead>
              <tbody>
                {stats.discountCodes.map((code, index) => (
                  <tr key={index}>
                    <td>
                      <code className="code-display">{code.code}</code>
                    </td>
                    <td>{code.discountPercentage}%</td>
                    <td>
                      {code.used ? (
                        <span className="badge badge-warning">Used</span>
                      ) : (
                        <span className="badge badge-success">Available</span>
                      )}
                    </td>
                    <td className="text-muted">
                      {new Date(code.createdAt).toLocaleDateString()}
                    </td>
                    <td className="text-muted">
                      {code.usedAt ? new Date(code.usedAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="text-muted">
                      {code.orderId ? (
                        <code className="code-display-sm">{code.orderId.substring(0, 8)}...</code>
                      ) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;
