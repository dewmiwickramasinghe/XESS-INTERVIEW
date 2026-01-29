import React, { useState, useEffect } from 'react';
import '../styles/Inventory.css';
import Categories from './Categories';
import Products from './Products';

function InventoryDashboard({ user, onBackToDashboard }) {
  const [activeTab, setActiveTab] = useState('categories');
  const [loading, setLoading] = useState(false);;

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:8000/logout.php', { method: 'POST' });
      if (onBackToDashboard) onBackToDashboard();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="inventory-app">
      <div className="inventory-header">
        <div>
          <div className="header-top">
            <button className="back-btn" onClick={onBackToDashboard}>
              ← Back to Dashboard
            </button>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
          <h1>📦 Inventory Management System</h1>
          <p>Welcome, {user?.username}!</p>
        </div>
      </div>

      <div className="inventory-tabs">
        <button
          className={`tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          📋 Categories
        </button>
        <button
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          🛍️ Products
        </button>
      </div>

      <div className="inventory-content">
        {activeTab === 'categories' && <Categories />}
        {activeTab === 'products' && <Products />}
      </div>
    </div>
  );
}

export default InventoryDashboard;
