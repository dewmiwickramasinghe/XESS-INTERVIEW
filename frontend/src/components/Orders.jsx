import React, { useEffect, useMemo, useState } from 'react';
import '../styles/Orders.css';

const API_URL = 'http://localhost:8000';

function Orders() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ productId: '', quantity: 1 }]);

  useEffect(() => {
    loadData();
  }, []);

  const showMessage = (text, type) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadCustomers(), loadProducts(), loadOrders()]);
    } catch (error) {
      showMessage('Failed to load order data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadCustomers = async () => {
    const response = await fetch(`${API_URL}/api-customers.php`, { credentials: 'include' });
    const data = await response.json();
    if (data.success) {
      setCustomers(data.customers);
    } else {
      throw new Error(data.message || 'Failed to load customers');
    }
  };

  const loadProducts = async () => {
    const response = await fetch(`${API_URL}/api-products.php`, { credentials: 'include' });
    const data = await response.json();
    if (data.success) {
      setProducts(data.products || []);
    } else {
      throw new Error(data.message || 'Failed to load products');
    }
  };

  const loadOrders = async () => {
    const response = await fetch(`${API_URL}/api-orders.php`, { credentials: 'include' });
    const data = await response.json();
    if (data.success) {
      setOrders(data.orders || []);
    } else {
      throw new Error(data.message || 'Failed to load orders');
    }
  };

  const addItem = () => {
    setItems([...items, { productId: '', quantity: 1 }]);
  };

  const removeItem = (index) => {
    const next = items.filter((_, i) => i !== index);
    setItems(next.length > 0 ? next : [{ productId: '', quantity: 1 }]);
  };

  const updateItem = (index, field, value) => {
    const next = items.map((item, i) => (i === index ? { ...item, [field]: value } : item));
    setItems(next);
  };

  const orderTotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const product = products.find((p) => String(p.id) === String(item.productId));
      if (!product) return sum;
      const quantity = Number(item.quantity) || 0;
      const price = Number(product.price) || 0;
      return sum + quantity * price;
    }, 0);
  }, [items, products]);

  const validateOrder = () => {
    if (!customerId) {
      showMessage('Please select a customer', 'error');
      return false;
    }

    for (const item of items) {
      if (!item.productId) {
        showMessage('Please select a product for each item', 'error');
        return false;
      }
      const quantity = Number(item.quantity);
      if (!quantity || quantity <= 0) {
        showMessage('Quantity must be greater than 0', 'error');
        return false;
      }
      const product = products.find((p) => String(p.id) === String(item.productId));
      if (product && quantity > Number(product.stock_quantity)) {
        showMessage(`Not enough stock for ${product.name}. Available: ${product.stock_quantity}`, 'error');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateOrder()) return;

    const payload = {
      customer_id: Number(customerId),
      items: items.map((item) => ({
        product_id: Number(item.productId),
        quantity: Number(item.quantity)
      }))
    };

    try {
      const response = await fetch(`${API_URL}/api-orders.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (data.success) {
        showMessage('Order created successfully', 'success');
        setCustomerId('');
        setItems([{ productId: '', quantity: 1 }]);
        await Promise.all([loadOrders(), loadProducts()]);
      } else {
        showMessage(data.message || 'Failed to create order', 'error');
      }
    } catch (error) {
      showMessage('Failed to create order', 'error');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await fetch(`${API_URL}/api-orders.php?id=${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (data.success) {
        showMessage(`Order ${status} successfully`, 'success');
        await loadOrders();
      } else {
        showMessage(data.message || 'Failed to update order', 'error');
      }
    } catch (error) {
      showMessage('Failed to update order status', 'error');
    }
  };

  if (loading) {
    return <div className="loading-container"><div className="loading-spinner"></div></div>;
  }

  return (
    <div className="orders-container">
      <h2>🧾 Order Creation</h2>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="orders-form-section">
        <h3>Create New Order</h3>
        <form onSubmit={handleSubmit} className="orders-form">
          <div className="orders-row">
            <label htmlFor="orderCustomer">Customer</label>
            <select
              id="orderCustomer"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
            >
              <option value="">Select customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} ({customer.email})
                </option>
              ))}
            </select>
          </div>

          <div className="order-items">
            <div className="order-items-header">
              <h4>Order Items</h4>
              <button type="button" className="btn-secondary" onClick={addItem}>Add Item</button>
            </div>

            {items.map((item, index) => (
              <div key={`${item.productId}-${index}`} className="order-item-row">
                <select
                  value={item.productId}
                  onChange={(e) => updateItem(index, 'productId', e.target.value)}
                >
                  <option value="">Select product</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} (Stock: {product.stock_quantity})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                />
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => removeItem(index)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="order-summary">
            <div className="order-total">Total: Rs. {orderTotal.toFixed(2)}</div>
            <button type="submit" className="btn-primary">Save Order</button>
          </div>
        </form>
      </div>

      <div className="orders-list">
        <h3>Recent Orders</h3>
        {orders.length === 0 ? (
          <p className="no-data">No orders yet</p>
        ) : (
          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.customer_name}</td>
                    <td>Rs. {Number(order.total_amount).toFixed(2)}</td>
                    <td>
                      <span className={`status-badge status-${order.status || 'pending'}`}>
                        {(order.status || 'pending').toUpperCase()}
                      </span>
                    </td>
                    <td>{new Date(order.created_at).toLocaleString()}</td>
                    <td>
                      <ul className="order-items-list">
                        {(order.items || []).map((item, idx) => (
                          <li key={`${order.id}-${idx}`}>
                            {item.product_name} × {item.quantity}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td>
                      {order.status === 'pending' && (
                        <div className="order-actions">
                          <button
                            className="btn-success-sm"
                            onClick={() => updateOrderStatus(order.id, 'completed')}
                          >
                            Complete
                          </button>
                          <button
                            className="btn-danger-sm"
                            onClick={() => updateOrderStatus(order.id, 'cancelled')}
                          >
                            Cancel
                          </button>
                        </div>
                      )}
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

export default Orders;
