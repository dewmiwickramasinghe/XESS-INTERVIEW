import React, { useState, useEffect } from 'react';
import '../styles/Products.css';

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [stats, setStats] = useState({
    count: 0,
    totalValue: 0,
    totalStock: 0,
  });
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    price: '',
    stock_quantity: '',
    description: '',
  });

  const API_URL = 'http://localhost:8000';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadProducts(), loadCategories()]);
    } catch (error) {
      showMessage('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/api-products.php`, {
        credentials: 'include'
      });
      const data = await response.json();

      if (data.success) {
        setProducts(data.products);
        calculateStats(data.products);
      } else {
        showMessage(data.message, 'error');
      }
    } catch (error) {
      showMessage('Failed to load products', 'error');
    }
  };

  const loadCategories = async () => {
    try {
      const response = await fetch(`${API_URL}/api-categories.php`, {
        credentials: 'include'
      });
      const data = await response.json();

      if (data.success) {
        setCategories(data.categories);
      }
    } catch (error) {
      showMessage('Failed to load categories', 'error');
    }
  };

  const calculateStats = (products) => {
    const count = products.length;
    const totalValue = products.reduce(
      (sum, p) => sum + p.price * p.stock_quantity,
      0
    );
    const totalStock = products.reduce((sum, p) => sum + p.stock_quantity, 0);
    setStats({ count, totalValue, totalStock });
  };

  const showMessage = (text, type) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const getStockBadgeClass = (stock) => {
    if (stock === 0) return 'badge-low';
    if (stock < 10) return 'badge-medium';
    return 'badge-high';
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    const name = document.getElementById('productName').value.trim();
    const category_id = parseInt(
      document.getElementById('productCategory').value
    );
    const price = parseFloat(document.getElementById('productPrice').value);
    const stock_quantity =
      parseInt(document.getElementById('productStock').value) || 0;
    const description = document.getElementById('productDesc').value.trim();

    if (!name || !category_id || !price) {
      showMessage('Name, category, and price are required', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api-products.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name,
          category_id,
          price,
          stock_quantity,
          description,
        }),
      });

      const data = await response.json();
      if (data.success) {
        showMessage(data.message, 'success');
        document.getElementById('productName').value = '';
        document.getElementById('productCategory').value = '';
        document.getElementById('productPrice').value = '';
        document.getElementById('productStock').value = '';
        document.getElementById('productDesc').value = '';
        loadProducts();
      } else {
        showMessage(data.message, 'error');
      }
    } catch (error) {
      showMessage('Failed to create product', 'error');
    }
  };

  const handleEditProduct = async (id) => {
    try {
      const response = await fetch(`${API_URL}/api-products.php?action=get&id=${id}`, {
        credentials: 'include'
      });
      const data = await response.json();

      if (data.success) {
        const prod = data.product;
        setEditingId(id);
        setFormData({
          name: prod.name,
          category_id: prod.category_id,
          price: prod.price,
          stock_quantity: prod.stock_quantity,
          description: prod.description || '',
        });
        setShowEditModal(true);
      }
    } catch (error) {
      showMessage('Failed to load product', 'error');
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    const { name, category_id, price, stock_quantity, description } = formData;

    if (!name || !category_id || !price) {
      showMessage('Name, category, and price are required', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api-products.php?id=${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name,
          category_id: parseInt(category_id),
          price: parseFloat(price),
          stock_quantity: parseInt(stock_quantity),
          description,
        }),
      });

      const data = await response.json();
      if (data.success) {
        showMessage(data.message, 'success');
        setShowEditModal(false);
        loadProducts();
      } else {
        showMessage(data.message, 'error');
      }
    } catch (error) {
      showMessage('Failed to update product', 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;

    try {
      const response = await fetch(`${API_URL}/api-products.php?id=${id}`, {
        credentials: 'include',
        method: 'DELETE',
      });

      const data = await response.json();
      if (data.success) {
        showMessage(data.message, 'success');
        loadProducts();
      } else {
        showMessage(data.message, 'error');
      }
    } catch (error) {
      showMessage('Failed to delete product', 'error');
    }
  };

  return (
    <div className="products-container">
      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="stats">
        <div className="stat-box">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{stats.count}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Total Inventory Value</div>
          <div className="stat-value">${stats.totalValue.toFixed(2)}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Total Stock Items</div>
          <div className="stat-value">{stats.totalStock}</div>
        </div>
      </div>

      <div className="form-section">
        <h3>Add New Product</h3>
        {categories.length === 0 ? (
          <p className="info-message">Loading categories... Please wait.</p>
        ) : (
          <form onSubmit={handleCreateProduct}>
            <div className="form-row">
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  id="productName"
                  placeholder="e.g., iPhone 15"
                  required
                />
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select id="productCategory" required>
                  <option value="">Select a category...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Price ($) *</label>
                <input
                  type="number"
                  id="productPrice"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                />
              </div>
              <div className="form-group">
                <label>Stock Quantity *</label>
                <input
                  type="number"
                  id="productStock"
                  placeholder="0"
                  min="0"
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                id="productDesc"
                placeholder="Optional description..."
              ></textarea>
            </div>
            <button type="submit" className="btn-primary">
              Add Product
            </button>
          </form>
        )}
      </div>

      <div className="table-section">
        <h3>Products List</h3>
        {loading ? (
          <p>Loading...</p>
        ) : products.length === 0 ? (
          <p className="empty-state">No products yet. Create one!</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Value</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => {
                  const value = (prod.price * prod.stock_quantity).toFixed(2);
                  const isLowStock = prod.stock_quantity < 10;
                  return (
                    <tr key={prod.id} className={isLowStock ? 'low-stock-row' : ''}>
                      <td><strong>{prod.id}</strong></td>
                      <td>
                        {prod.name}
                        {isLowStock && <span className="low-stock-warning"> ⚠️ Low Stock</span>}
                      </td>
                      <td>{prod.category_name}</td>
                      <td>${parseFloat(prod.price).toFixed(2)}</td>
                      <td>
                        <span
                          className={`badge ${getStockBadgeClass(
                            prod.stock_quantity
                          )}`}
                        >
                          {prod.stock_quantity}
                        </span>
                      </td>
                      <td>${value}</td>
                      <td>
                        {new Date(prod.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="actions">
                          <button
                            className="btn-edit"
                            onClick={() => handleEditProduct(prod.id)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn-delete"
                            onClick={() => handleDeleteProduct(prod.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showEditModal && (
        <div className="modal active">
          <div className="modal-content">
            <h3>Edit Product</h3>
            <form onSubmit={handleUpdateProduct}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  value={formData.category_id}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category_id: e.target.value,
                    })
                  }
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Price</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  step="0.01"
                />
              </div>
              <div className="form-group">
                <label>Stock</label>
                <input
                  type="number"
                  value={formData.stock_quantity}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      stock_quantity: e.target.value,
                    })
                  }
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                ></textarea>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;
