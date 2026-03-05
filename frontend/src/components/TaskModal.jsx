import React, { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import '../styles/Modal.css';

function TaskModal({ task, machines, defaultMachineId, onClose, onSave }) {
  const [formData, setFormData] = useState({
    machine_id: defaultMachineId || '',
    task_description: '',
    scheduled_date: '',
    status: 'Scheduled',
    priority: 'Medium',
    assigned_to: '',
    estimated_duration_hours: 2.0,
    notes: ''
  });
  
  useEffect(() => {
    if (task) {
      setFormData({
        machine_id: task.machine_id,
        task_description: task.task_description,
        scheduled_date: task.scheduled_date,
        status: task.status,
        priority: task.priority,
        assigned_to: task.assigned_to || '',
        estimated_duration_hours: task.estimated_duration_hours,
        notes: task.notes || ''
      });
    } else if (defaultMachineId) {
      setFormData(prev => ({ ...prev, machine_id: defaultMachineId }));
    }
  }, [task, defaultMachineId]);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      machine_id: parseInt(formData.machine_id),
      estimated_duration_hours: parseFloat(formData.estimated_duration_hours)
    });
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{task ? 'Edit Task' : 'Schedule New Task'}</h3>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Machine *</label>
            <select
              name="machine_id"
              value={formData.machine_id}
              onChange={handleChange}
              required
              disabled={!!defaultMachineId}
            >
              <option value="">Select a machine</option>
              {machines.map(machine => (
                <option key={machine.machine_id} value={machine.machine_id}>
                  {machine.name} - {machine.location}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label>Task Description *</label>
            <textarea
              name="task_description"
              value={formData.task_description}
              onChange={handleChange}
              required
              rows="3"
              placeholder="Describe the maintenance task..."
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Scheduled Date *</label>
              <input
                type="date"
                name="scheduled_date"
                value={formData.scheduled_date}
                onChange={handleChange}
                required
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
                <option value="Scheduled">Scheduled</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Priority *</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                required
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Estimated Duration (hours) *</label>
              <input
                type="number"
                name="estimated_duration_hours"
                value={formData.estimated_duration_hours}
                onChange={handleChange}
                required
                min="0.5"
                step="0.5"
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Assigned To</label>
            <input
              type="text"
              name="assigned_to"
              value={formData.assigned_to}
              onChange={handleChange}
              placeholder="Technician name or ID"
            />
          </div>
          
          <div className="form-group">
            <label>Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
              placeholder="Additional notes or instructions..."
            />
          </div>
          
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {task ? 'Update Task' : 'Schedule Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskModal;
