import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiAlertTriangle, FiClock, FiCheckCircle, FiTool } from 'react-icons/fi';
import { dashboardAPI, machinesAPI, tasksAPI } from '../services/api';
import StatCard from '../components/StatCard';
import '../styles/Dashboard.css';

function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [overdueMachines, setOverdueMachines] = useState([]);
  const [overdueTasks, setOverdueTasks] = useState([]);
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  
  useEffect(() => {
    fetchDashboardData();
  }, []);
  
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [dashboard, machines, tasks, upcoming] = await Promise.all([
        dashboardAPI.getData(),
        machinesAPI.getOverdue(),
        tasksAPI.getOverdue(),
        tasksAPI.getUpcoming(7)
      ]);
      
      setDashboardData(dashboard.data);
      setOverdueMachines(machines.data);
      setOverdueTasks(tasks.data);
      setUpcomingTasks(upcoming.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }
  
  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Maintenance Dashboard</h2>
        <button className="btn-primary" onClick={fetchDashboardData}>
          Refresh
        </button>
      </div>
      
      <div className="stats-grid">
        <StatCard
          title="Total Machines"
          value={dashboardData?.machines?.total_machines || 0}
          icon={<FiTool />}
          color="blue"
        />
        <StatCard
          title="Overdue Maintenance"
          value={dashboardData?.machines?.overdue_count || 0}
          icon={<FiAlertTriangle />}
          color="red"
        />
        <StatCard
          title="Due This Week"
          value={dashboardData?.machines?.due_soon_count || 0}
          icon={<FiClock />}
          color="orange"
        />
        <StatCard
          title="Total Tasks"
          value={dashboardData?.tasks?.total_tasks || 0}
          icon={<FiCheckCircle />}
          color="green"
        />
      </div>
      
      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="section-header">
            <h3>
              <FiAlertTriangle className="section-icon critical" />
              Overdue Machines ({overdueMachines.length})
            </h3>
          </div>
          <div className="card">
            {overdueMachines.length === 0 ? (
              <p className="empty-state">No overdue machines</p>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Machine</th>
                      <th>Location</th>
                      <th>Last Maintenance</th>
                      <th>Days Overdue</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overdueMachines.map((machine) => (
                      <tr key={machine.machine_id}>
                        <td>
                          <strong>{machine.name}</strong>
                        </td>
                        <td>{machine.location}</td>
                        <td>{new Date(machine.last_maintenance_date).toLocaleDateString()}</td>
                        <td>
                          <span className="badge badge-danger">
                            {Math.abs(machine.days_until_maintenance)} days
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge status-${machine.status.toLowerCase().replace(' ', '-')}`}>
                            {machine.status}
                          </span>
                        </td>
                        <td>
                          <Link to={`/machines/${machine.machine_id}`} className="btn-sm">
                            View Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        
        <div className="dashboard-section">
          <div className="section-header">
            <h3>
              <FiClock className="section-icon warning" />
              Upcoming Tasks (Next 7 Days) ({upcomingTasks.length})
            </h3>
          </div>
          <div className="card">
            {upcomingTasks.length === 0 ? (
              <p className="empty-state">No upcoming tasks</p>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Task</th>
                      <th>Machine ID</th>
                      <th>Scheduled Date</th>
                      <th>Status</th>
                      <th>Priority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcomingTasks.slice(0, 10).map((task) => (
                      <tr key={task.task_id}>
                        <td>{task.task_description}</td>
                        <td>
                          <Link to={`/machines/${task.machine_id}`}>
                            Machine #{task.machine_id}
                          </Link>
                        </td>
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        
        <div className="dashboard-section">
          <div className="section-header">
            <h3>
              <FiAlertTriangle className="section-icon critical" />
              Overdue Tasks ({overdueTasks.length})
            </h3>
          </div>
          <div className="card">
            {overdueTasks.length === 0 ? (
              <p className="empty-state">No overdue tasks</p>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Task</th>
                      <th>Machine ID</th>
                      <th>Scheduled Date</th>
                      <th>Days Overdue</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overdueTasks.map((task) => (
                      <tr key={task.task_id}>
                        <td>{task.task_description}</td>
                        <td>
                          <Link to={`/machines/${task.machine_id}`}>
                            Machine #{task.machine_id}
                          </Link>
                        </td>
                        <td>{new Date(task.scheduled_date).toLocaleDateString()}</td>
                        <td>
                          <span className="badge badge-danger">
                            {Math.abs(task.days_until_due)} days
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge status-${task.status.toLowerCase().replace(' ', '-')}`}>
                            {task.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
