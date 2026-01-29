import React from 'react';
import '../styles/Dashboard.css';

function Dashboard({ user, onNavigateToInventory, onNavigateToCustomers, onNavigateToOrders, onLogout }) {
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {user?.username}! 👋</h1>
        <button className="logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>

      <div className="dashboard-content">
        <h2>Select a System</h2>
        <div className="systems-grid">
          <button 
            className="system-box inventory-box" 
            onClick={() => {
              console.log('Inventory button clicked!');
              onNavigateToInventory();
            }}
            type="button"
          >
            <div className="box-icon">📦</div>
            <div className="box-title">Inventory System</div>
            <div className="box-description">
              Manage your products and categories
            </div>
            <div className="box-arrow">→</div>
          </button>
          
          <button 
            className="system-box customers-box" 
            onClick={() => {
              console.log('Customers button clicked!');
              onNavigateToCustomers();
            }}
            type="button"
          >
            <div className="box-icon">👥</div>
            <div className="box-title">Customer Management</div>
            <div className="box-description">
              Manage your customers information
            </div>
            <div className="box-arrow">→</div>
          </button>

          <button 
            className="system-box orders-box" 
            onClick={() => {
              console.log('Orders button clicked!');
              onNavigateToOrders();
            }}
            type="button"
          >
            <div className="box-icon">🧾</div>
            <div className="box-title">Order Creation</div>
            <div className="box-description">
              Create orders and manage stock
            </div>
            <div className="box-arrow">→</div>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
