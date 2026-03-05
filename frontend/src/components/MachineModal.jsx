import React, { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import '../styles/Modal.css';

function MachineModal({ machine, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    last_maintenance_date: '',
    maintenance_interval_days: 30,
    status: 'Operational'
  });
  
  useEffect(() => {
    if (machine) {
      setFormData({
        name: machine.name,
        location: machine.location,
        last_maintenance_date: machine.last_maintenance_date,
        maintenance_interval_days: machine.maintenance_interval_days,
        status: machine.status
      });
    }
  }, [machine]);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'maintenance_interval_days' ? parseInt(value) : value
    }));
  };
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{machine ? 'Edit Machine' : 'Add New Machine'}</h3>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Machine Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g., Press 101"
            />
          </div>
          
          <div className="form-group">
            <label>Location *</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
              placeholder="e.g., Plant 1 - Section A"
            />
          </div>
          
          <div className="form-group">
            <label>Last Maintenance Date *</label>
            <input
              type="date"
              name="last_maintenance_date"
              value={formData.last_maintenance_date}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Maintenance Interval (Days) *</label>
            <input
              type="number"
              name="maintenance_interval_days"
              value={formData.maintenance_interval_days}
              onChange={handleChange}
              required
              min="1"
            />
          </div>
          
          <div className="form-group">
            <label>Status *</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
            >
              <option value="Operational">Operational</option>
              <option value="Needs Maintenance">Needs Maintenance</option>
              <option value="Under Maintenance">Under Maintenance</option>
            </select>
          </div>
          
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {machine ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MachineModal;
