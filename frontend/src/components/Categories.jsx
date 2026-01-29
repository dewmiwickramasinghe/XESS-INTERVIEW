import React, { useState, useEffect } from 'react';
import '../styles/Categories.css';

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });

  const API_URL = 'http://localhost:8000';

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api-categories.php`, {
        credentials: 'include'
      });
      const data = await response.json();

      if (data.success) {
        setCategories(data.categories);
      } else {
        showMessage(data.message, 'error');
      }
    } catch (error) {
      showMessage('Failed to load categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text, type) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    const name = document.getElementById('categoryName').value.trim();
    const description = document.getElementById('categoryDesc').value.trim();

    if (!name) {
      showMessage('Category name is required', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api-categories.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, description }),
      });

      const data = await response.json();
      console.log('Create category response:', data);
      
      if (data.success) {
        showMessage(data.message, 'success');
        document.getElementById('categoryName').value = '';
        document.getElementById('categoryDesc').value = '';
        loadCategories();
      } else {
        showMessage(data.message || 'Failed to create category', 'error');
        console.error('API Error:', data);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      showMessage('Network error: ' + error.message, 'error');
    }
  };

  const handleEditCategory = (id, name, description) => {
    setEditingId(id);
    setFormData({ name, description: description || '' });
    setShowEditModal(true);
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    const { name, description } = formData;

    if (!name) {
      showMessage('Category name is required', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api-categories.php?id=${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, description }),
      });

      const data = await response.json();
      if (data.success) {
        showMessage(data.message, 'success');
        setShowEditModal(false);
        loadCategories();
      } else {
        showMessage(data.message, 'error');
      }
    } catch (error) {
      showMessage('Failed to update category', 'error');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;

    try {
      const response = await fetch(`${API_URL}/api-categories.php?id=${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      const data = await response.json();
      if (data.success) {
        showMessage(data.message, 'success');
        loadCategories();
      } else {
        showMessage(data.message, 'error');
      }
    } catch (error) {
      showMessage('Failed to delete category', 'error');
    }
  };

  return (
    <div className="categories-container">
      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="stats">
        <div className="stat-box">
          <div className="stat-label">Total Categories</div>
          <div className="stat-value">{categories.length}</div>
        </div>
      </div>

      <div className="form-section">
        <h3>Add New Category</h3>
        <form onSubmit={handleCreateCategory}>
          <div className="form-group">
            <label>Category Name *</label>
            <input
              type="text"
              id="categoryName"
              placeholder="e.g., Electronics"
              required
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              id="categoryDesc"
              placeholder="Optional description..."
            ></textarea>
          </div>
          <button type="submit" className="btn-primary">
            Add Category
          </button>
        </form>
      </div>

      <div className="table-section">
        <h3>📱 Phone Categories</h3>
        {loading ? (
          <p>Loading...</p>
        ) : categories.length === 0 ? (
          <p className="empty-state">No categories yet. Create one!</p>
        ) : (
          <>
            <div className="categories-grid">
              {categories.map((cat) => (
                <div key={cat.id} className="category-card">
                  <div className="card-header">
                    <div className="card-icon">{getCategoryIcon(cat.name)}</div>
                    <button 
                      className="btn-delete-small"
                      onClick={() => handleDeleteCategory(cat.id)}
                      title="Delete category"
                    >
                      ✕
                    </button>
                  </div>
                  <h4>{cat.name}</h4>
                  <p className="card-description">{cat.description || 'No description'}</p>
                  <div className="card-footer">
                    <span className="product-badge">{cat.product_count} products</span>
                    <button 
                      className="btn-edit-small"
                      onClick={() => handleEditCategory(cat.id, cat.name, cat.description)}
                      title="Edit category"
                    >
                      ✎
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="table-section" style={{marginTop: '2rem'}}>
              <h3>📊 Detailed View</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Description</th>
                      <th>Products</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => (
                      <tr key={cat.id}>
                        <td><strong>{cat.id}</strong></td>
                        <td>{cat.name}</td>
                        <td>{cat.description || '-'}</td>
                        <td>
                          <span className="badge badge-high">
                            {cat.product_count}
                          </span>
                        </td>
                        <td>{new Date(cat.created_at).toLocaleDateString()}</td>
                        <td>
                          <div className="actions">
                            <button
                              className="btn-edit"
                              onClick={() =>
                                handleEditCategory(
                                  cat.id,
                                  cat.name,
                                  cat.description
                                )
                              }
                            >
                              Edit
                            </button>
                            <button
                              className="btn-delete"
                              onClick={() => handleDeleteCategory(cat.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {showEditModal && (
        <div className="modal active">
          <div className="modal-content">
            <h3>Edit Category</h3>
            <form onSubmit={handleUpdateCategory}>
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
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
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

export default Categories;

function getCategoryIcon(categoryName) {
  const icons = {
    'Smartphones': '📱',
    'Tablets': '📱',
    'Accessories': '🎧',
    'Headphones': '🎧',
    'Chargers': '🔌',
    'Cases & Covers': '🛡️',
    'Screen Protectors': '🛡️',
    'Power Banks': '🔋',
    'Cables': '🔌',
    'SIM Cards': '📳',
  };
  return icons[categoryName] || '📦';
}
