import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiFilter } from 'react-icons/fi';
import { tasksAPI, machinesAPI } from '../services/api';
import TaskModal from '../components/TaskModal';
import '../styles/Tasks.css';

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  
  useEffect(() => {
    fetchData();
  }, [filterStatus, filterPriority]);
  
  const fetchData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterStatus !== 'all') params.status = filterStatus;
      if (filterPriority !== 'all') params.priority = filterPriority;
      
      const [tasksRes, machinesRes] = await Promise.all([
        tasksAPI.getAll(params),
        machinesAPI.getAll()
      ]);
      
      setTasks(tasksRes.data);
      setMachines(machinesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleCreate = () => {
    setEditingTask(null);
    setShowModal(true);
  };
  
  const handleEdit = (task) => {
    setEditingTask(task);
    setShowModal(true);
  };
  
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await tasksAPI.delete(id);
        fetchData();
      } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task');
      }
    }
  };
  
  const handleSave = async (taskData) => {
    try {
      if (editingTask) {
        await tasksAPI.update(editingTask.task_id, taskData);
      } else {
        await tasksAPI.create(taskData);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      console.error('Error saving task:', error);
      alert('Failed to save task');
    }
  };
  
  const getMachineName = (machineId) => {
    const machine = machines.find(m => m.machine_id === machineId);
    return machine ? machine.name : `Machine #${machineId}`;
  };
  
  if (loading) {
    return <div className="loading">Loading tasks...</div>;
  }
  
  return (
    <div className="tasks-page">
      <div className="page-header">
        <h2>Maintenance Tasks</h2>
        <button className="btn-primary" onClick={handleCreate}>
          <FiPlus /> Schedule Task
        </button>
      </div>
      
      <div className="filters-bar">
        <div className="filter-group">
          <FiFilter />
          <select 
            className="filter-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          
          <select 
            className="filter-select"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
          >
            <option value="all">All Priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>
      
      <div className="card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Task ID</th>
                <th>Description</th>
                <th>Machine</th>
                <th>Scheduled Date</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assigned To</th>
                <th>Duration (hrs)</th>
                <th>Completed On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan="10" className="empty-state">
                    No tasks found
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task.task_id} className={task.is_overdue ? 'overdue-row' : ''}>
                    <td>#{task.task_id}</td>
                    <td>
                      <div className="task-description">
                        {task.task_description}
                        {task.is_overdue && (
                          <span className="badge badge-danger">Overdue</span>
                        )}
                      </div>
                    </td>
                    <td>{getMachineName(task.machine_id)}</td>
                    <td>{new Date(task.scheduled_date).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge status-${task.status.toLowerCase().replace(' ', '-')}`}>
                        {task.status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td>{task.assigned_to || '-'}</td>
                    <td>{task.estimated_duration_hours}</td>
                    <td>
                      {task.completed_on 
                        ? new Date(task.completed_on).toLocaleDateString() 
                        : '-'
                      }
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-icon"
                          onClick={() => handleEdit(task)}
                          title="Edit"
                        >
                          <FiEdit2 />
                        </button>
                        <button 
                          className="btn-icon btn-danger"
                          onClick={() => handleDelete(task.task_id)}
                          title="Delete"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {showModal && (
        <TaskModal
          task={editingTask}
          machines={machines}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

export default Tasks;
