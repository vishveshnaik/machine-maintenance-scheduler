import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiEdit2, FiCalendar, FiMapPin, FiActivity } from 'react-icons/fi';
import { machinesAPI, tasksAPI } from '../services/api';
import TaskModal from '../components/TaskModal';
import '../styles/MachineDetail.css';

function MachineDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [machine, setMachine] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  
  useEffect(() => {
    fetchData();
  }, [id]);
  
  const fetchData = async () => {
    try {
      setLoading(true);
      const [machineRes, tasksRes] = await Promise.all([
        machinesAPI.getById(id),
        tasksAPI.getByMachine(id, true)
      ]);
      
      setMachine(machineRes.data);
      setTasks(tasksRes.data);
    } catch (error) {
      console.error('Error fetching machine details:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleScheduleAuto = async () => {
    try {
      await tasksAPI.scheduleAuto(id);
      alert('Automatic maintenance task scheduled successfully!');
      fetchData();
    } catch (error) {
      console.error('Error scheduling auto task:', error);
      alert('Failed to schedule automatic task');
    }
  };
  
  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };
  
  const handleSaveTask = async (taskData) => {
    try {
      if (editingTask) {
        await tasksAPI.update(editingTask.task_id, taskData);
      } else {
        await tasksAPI.create({ ...taskData, machine_id: parseInt(id) });
      }
      setShowTaskModal(false);
      fetchData();
    } catch (error) {
      console.error('Error saving task:', error);
      alert('Failed to save task');
    }
  };
  
  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      await tasksAPI.update(taskId, { status: newStatus });
      fetchData();
    } catch (error) {
      console.error('Error updating task status:', error);
      alert('Failed to update task status');
    }
  };
  
  if (loading) {
    return <div className="loading">Loading machine details...</div>;
  }
  
  if (!machine) {
    return <div className="error">Machine not found</div>;
  }
  
  const getMaintenanceStatusColor = () => {
    if (machine.is_overdue) return 'critical';
    if (machine.days_until_maintenance <= 7) return 'warning';
    return 'normal';
  };
  
  return (
    <div className="machine-detail">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/machines')}>
          <FiArrowLeft /> Back to Machines
        </button>
        <h2>{machine.name}</h2>
      </div>
      
      <div className="machine-info-grid">
        <div className="info-card">
          <div className="info-header">
            <FiMapPin className="info-icon" />
            <h3>Machine Information</h3>
          </div>
          <div className="info-content">
            <div className="info-row">
              <span className="info-label">Machine ID:</span>
              <span className="info-value">#{machine.machine_id}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Name:</span>
              <span className="info-value">{machine.name}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Location:</span>
              <span className="info-value">{machine.location}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Status:</span>
              <span className={`status-badge status-${machine.status.toLowerCase().replace(' ', '-')}`}>
                {machine.status}
              </span>
            </div>
          </div>
        </div>
        
        <div className="info-card">
          <div className="info-header">
            <FiCalendar className="info-icon" />
            <h3>Maintenance Schedule</h3>
          </div>
          <div className="info-content">
            <div className="info-row">
              <span className="info-label">Last Maintenance:</span>
              <span className="info-value">
                {new Date(machine.last_maintenance_date).toLocaleDateString()}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">Next Maintenance:</span>
              <span className="info-value">
                {new Date(machine.next_maintenance_date).toLocaleDateString()}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">Interval:</span>
              <span className="info-value">{machine.maintenance_interval_days} days</span>
            </div>
            <div className="info-row">
              <span className="info-label">Maintenance Status:</span>
              <span className={`maintenance-status ${getMaintenanceStatusColor()}`}>
                {machine.is_overdue 
                  ? `Overdue by ${Math.abs(machine.days_until_maintenance)} days`
                  : `Due in ${machine.days_until_maintenance} days`
                }
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="tasks-section">
        <div className="section-header">
          <h3>
            <FiActivity className="section-icon" />
            Maintenance Tasks
          </h3>
          <div className="action-buttons">
            <button 
              className="btn-secondary"
              onClick={handleScheduleAuto}
            >
              Auto-Schedule Task
            </button>
            <button 
              className="btn-primary"
              onClick={() => {
                setEditingTask(null);
                setShowTaskModal(true);
              }}
            >
              Add Task
            </button>
          </div>
        </div>
        
        <div className="card">
          {tasks.length === 0 ? (
            <p className="empty-state">No tasks found for this machine</p>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Task ID</th>
                    <th>Description</th>
                    <th>Scheduled Date</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Completed On</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.task_id}>
                      <td>#{task.task_id}</td>
                      <td>{task.task_description}</td>
                      <td>{new Date(task.scheduled_date).toLocaleDateString()}</td>
                      <td>
                        <select
                          className={`status-select status-${task.status.toLowerCase().replace(' ', '-')}`}
                          value={task.status}
                          onChange={(e) => handleUpdateStatus(task.task_id, e.target.value)}
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                      <td>
                        <span className={`badge badge-${task.priority.toLowerCase()}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td>
                        {task.completed_on 
                          ? new Date(task.completed_on).toLocaleDateString() 
                          : '-'
                        }
                      </td>
                      <td>
                        <button 
                          className="btn-icon"
                          onClick={() => handleEditTask(task)}
                          title="Edit"
                        >
                          <FiEdit2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      
      {showTaskModal && (
        <TaskModal
          task={editingTask}
          machines={[machine]}
          defaultMachineId={parseInt(id)}
          onClose={() => setShowTaskModal(false)}
          onSave={handleSaveTask}
        />
      )}
    </div>
  );
}

export default MachineDetail;
