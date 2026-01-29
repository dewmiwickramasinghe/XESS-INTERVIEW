import React, { useState, useEffect } from 'react';
import '../styles/Customers.css';

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: ''
  });

  const API_URL = 'http://localhost:8000';

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api-customers.php`, {
        credentials: 'include'
      });
      const data = await response.json();

      if (data.success) {
        setCustomers(data.customers);
      } else {
        showMessage(data.message, 'error');
      }
    } catch (error) {
      showMessage('Failed to load customers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text, type) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    const name = document.getElementById('customerName').value.trim();
    const email = document.getElementById('customerEmail').value.trim();
    const phone = document.getElementById('customerPhone').value.trim();
    const address = document.getElementById('customerAddress').value.trim();
    const city = document.getElementById('customerCity').value.trim();
    const country = document.getElementById('customerCountry').value.trim();

    if (!name || !email || !phone) {
      showMessage('Name, email, and phone are required', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api-customers.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, email, phone, address, city, country }),
      });

      const data = await response.json();
      
      if (data.success) {
        showMessage(data.message, 'success');
        document.getElementById('customerName').value = '';
        document.getElementById('customerEmail').value = '';
        document.getElementById('customerPhone').value = '';
        document.getElementById('customerAddress').value = '';
        document.getElementById('customerCity').value = '';
        document.getElementById('customerCountry').value = '';
        loadCustomers();
      } else {
        showMessage(data.message || 'Failed to create customer', 'error');
      }
    } catch (error) {
      showMessage('Network error: ' + error.message, 'error');
    }
  };

  const handleEditCustomer = (id, name, email, phone, address, city, country) => {
    console.log('📝 Edit clicked for customer ID:', id);
    setEditingId(id);
    setFormData({ 
      name: name || '', 
      email: email || '', 
      phone: phone || '', 
      address: address || '', 
      city: city || '', 
      country: country || '' 
    });
    setShowEditModal(true);
    console.log('📝 Modal state updated, showEditModal should be true');
  };

  const handleUpdateCustomer = async (e) => {
    e.preventDefault();
    const { name, email, phone, address, city, country } = formData;

    if (!name || !email || !phone) {
      showMessage('Name, email, and phone are required', 'error');
      return;
    }

    try {
      console.log('Updating customer:', { id: editingId, name, email, phone, address, city, country });
      const response = await fetch(`${API_URL}/api-customers.php?id=${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, email, phone, address, city, country }),
      });

      const data = await response.json();
      console.log('Update response:', data);
      
      if (data.success) {
        showMessage(data.message, 'success');
        setShowEditModal(false);
        loadCustomers();
      } else {
        showMessage(data.message, 'error');
      }
    } catch (error) {
      console.error('Update error:', error);
      showMessage('Failed to update customer: ' + error.message, 'error');
    }
  };

  const handleDeleteCustomer = async (id) => {
    if (!window.confirm('Delete this customer?')) return;

    try {
      const response = await fetch(`${API_URL}/api-customers.php?id=${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      const data = await response.json();
      if (data.success) {
        showMessage(data.message, 'success');
        loadCustomers();
      } else {
        showMessage(data.message, 'error');
      }
    } catch (error) {
      showMessage('Failed to delete customer', 'error');
    }
  };

  if (loading) {
    return <div className="loading-container"><div className="loading-spinner"></div></div>;
  }

  return (
    <div className="customers-container">
      <h2>👥 Customers Management</h2>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {/* Create Customer Form */}
      <div className="form-section">
        <h3>Add New Customer</h3>
        <form onSubmit={handleCreateCustomer} className="form-grid">
          <input
            id="customerName"
            type="text"
            placeholder="Customer Name *"
            required
          />
          <input
            id="customerEmail"
            type="email"
            placeholder="Email Address *"
            required
          />
          <input
            id="customerPhone"
            type="tel"
            placeholder="Phone Number *"
            required
          />
          <input
            id="customerAddress"
            type="text"
            placeholder="Address"
          />
          <input
            id="customerCity"
            type="text"
            placeholder="City"
          />
          <input
            id="customerCountry"
            type="text"
            placeholder="Country"
          />
          <button type="submit" className="btn-primary">Add Customer</button>
        </form>
      </div>

      {/* Customers List */}
      <div className="customers-list">
        <h3>Customer List ({customers.length})</h3>
        {customers.length === 0 ? (
          <p className="no-data">No customers found</p>
        ) : (
          <div className="table-wrapper">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th>Country</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    <td>{customer.city || '-'}</td>
                    <td>{customer.country || '-'}</td>
                    <td className="actions">
                      <button
                        type="button"
                        className="btn-edit"
                        onClick={() => {
                          console.log('Edit button clicked for customer:', customer.id);
                          handleEditCustomer(
                            customer.id,
                            customer.name,
                            customer.email,
                            customer.phone,
                            customer.address,
                            customer.city,
                            customer.country
                          );
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => handleDeleteCustomer(customer.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="customers-modal-overlay">
          <div className="customers-modal">
            <div style={{ fontSize: '12px', color: '#999', marginBottom: '10px' }}>
              ✅ Modal Loaded (ID: {editingId})
            </div>
            <h3>Edit Customer</h3>
            <form onSubmit={handleUpdateCustomer} className="form-grid">
              <input
                type="text"
                placeholder="Customer Name *"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <input
                type="email"
                placeholder="Email Address *"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <input
                type="tel"
                placeholder="Phone Number *"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
              <input
                type="text"
                placeholder="Address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
              <input
                type="text"
                placeholder="City"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
              <input
                type="text"
                placeholder="Country"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              />
              <div className="customers-modal-actions">
                <button type="submit" className="btn-primary">Update</button>
                <button
                  type="button"
                  className="btn-cancel"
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

export default Customers;
