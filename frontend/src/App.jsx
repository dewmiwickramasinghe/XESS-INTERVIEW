import React, { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import InventoryDashboard from './components/InventoryDashboard';
import Customers from './components/Customers';
import Orders from './components/Orders';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('http://localhost:8000/check_auth.php', {
        credentials: 'include'
      });
      const data = await response.json();
      if (data.authenticated) {
        setIsAuthenticated(true);
        setUser(data.user);
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      setIsAuthenticated(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:8000/logout.php', { 
        method: 'POST',
        credentials: 'include'
      });
      setIsAuthenticated(false);
      setUser(null);
      setCurrentPage('dashboard');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleLoginSuccess = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    setCurrentPage('dashboard');
  };

  if (isAuthenticated === null) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (isAuthenticated) {
    console.log('Current Page:', currentPage);
    if (currentPage === 'dashboard') {
      return (
        <Dashboard 
          user={user} 
          onNavigateToInventory={() => {
            console.log('onNavigateToInventory called');
            setCurrentPage('inventory');
          }}
          onNavigateToCustomers={() => {
            console.log('onNavigateToCustomers called');
            setCurrentPage('customers');
          }}
          onNavigateToOrders={() => {
            console.log('onNavigateToOrders called');
            setCurrentPage('orders');
          }}
          onLogout={handleLogout}
        />
      );
    } else if (currentPage === 'inventory') {
      return (
        <InventoryDashboard 
          user={user}
          onBackToDashboard={() => {
            console.log('onBackToDashboard called');
            setCurrentPage('dashboard');
          }}
        />
      );
    } else if (currentPage === 'customers') {
      return (
        <div>
          <button 
            className="back-to-dashboard-btn"
            onClick={() => setCurrentPage('dashboard')}
            style={{
              position: 'absolute',
              top: '20px',
              left: '20px',
              padding: '10px 20px',
              background: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              zIndex: 10
            }}
          >
            ← Back to Dashboard
          </button>
          <Customers user={user} />
        </div>
      );
    } else if (currentPage === 'orders') {
      return (
        <div>
          <button 
            className="back-to-dashboard-btn"
            onClick={() => setCurrentPage('dashboard')}
            style={{
              position: 'absolute',
              top: '20px',
              left: '20px',
              padding: '10px 20px',
              background: '#00b4db',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              zIndex: 10
            }}
          >
            ← Back to Dashboard
          </button>
          <Orders />
        </div>
      );
    }
  }

  return <AuthPage onLoginSuccess={handleLoginSuccess} />;
}

function AuthPage({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const showMessage = (text, type) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const endpoint = isLogin ? '/login.php' : '/register.php';
    const username = document.getElementById('username')?.value.trim() ||
                     document.getElementById('reg-username')?.value.trim();
    const email = document.getElementById('email')?.value.trim() || '';
    const password = document.getElementById('password')?.value ||
                     document.getElementById('reg-password')?.value;
    const confirmPassword = document.getElementById('confirm-password')?.value || '';

    console.log('Form submission - Endpoint:', endpoint, 'Username:', username, 'Email:', email);

    if (!username || !password) {
      showMessage('Username and password are required', 'error');
      setLoading(false);
      return;
    }

    if (!isLogin) {
      if (!email) {
        showMessage('Email is required', 'error');
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        showMessage('Passwords do not match', 'error');
        setLoading(false);
        return;
      }
    }

    try {
      const url = `http://localhost:8000${endpoint}`;
      console.log('Sending request to:', url);
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(
          isLogin
            ? { username, password }
            : { username, email, password }
        ),
      });

      const data = await response.json();
      console.log('Server response:', data);

      if (data.success) {
        showMessage(data.message, 'success');
        if (isLogin) {
          setTimeout(() => {
            onLoginSuccess(data.user);
          }, 1500);
        } else {
          setIsLogin(true);
          document.getElementById('reg-username').value = '';
          document.getElementById('email').value = '';
          document.getElementById('reg-password').value = '';
          document.getElementById('confirm-password').value = '';
        }
      } else {
        showMessage(data.message, 'error');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      showMessage('Request failed. Server may be unavailable.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>🔐 Auth System</h1>
          <p>Secure Login & Registration</p>
        </div>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        {isLogin ? (
          <form onSubmit={handleSubmit} className="auth-form">
            <h2>Login to Your Account</h2>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                placeholder="Enter your username"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                placeholder="Enter your password"
                required
              />
            </div>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
            <p className="auth-toggle">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => setIsLogin(false)}
                className="toggle-link"
              >
                Register here
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <h2>Create an Account</h2>
            <div className="form-group">
              <label htmlFor="reg-username">Username</label>
              <input
                type="text"
                id="reg-username"
                placeholder="Choose a username (min 3 chars)"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-password">Password</label>
              <input
                type="password"
                id="reg-password"
                placeholder="Enter password (min 6 chars)"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="confirm-password">Confirm Password</label>
              <input
                type="password"
                id="confirm-password"
                placeholder="Confirm your password"
                required
              />
            </div>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Register'}
            </button>
            <p className="auth-toggle">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setIsLogin(true)}
                className="toggle-link"
              >
                Login here
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default App;
