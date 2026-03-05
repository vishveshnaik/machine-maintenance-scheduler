import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { machinesAPI } from '../services/api';
import MachineModal from '../components/MachineModal';
import '../styles/Machines.css';

function Machines() {
  const [machines, setMachines] = useState([]);
  const [filteredMachines, setFilteredMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMachine, setEditingMachine] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  
  useEffect(() => {
    fetchMachines();
  }, []);
  
  useEffect(() => {
    filterMachines();
  }, [searchTerm, filterStatus, machines]);
  
  const fetchMachines = async () => {
    try {
      setLoading(true);
      const response = await machinesAPI.getAll();
      setMachines(response.data);
    } catch (error) {
      console.error('Error fetching machines:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const filterMachines = () => {
    let filtered = machines;
    
    if (searchTerm) {
      filtered = filtered.filter(m => 
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(m => m.status === filterStatus);
    }
    
    setFilteredMachines(filtered);
  };
  
  const handleCreate = () => {
    setEditingMachine(null);
    setShowModal(true);
  };
  
  const handleEdit = (machine) => {
    setEditingMachine(machine);
    setShowModal(true);
  };
  
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this machine?')) {
      try {
        await machinesAPI.delete(id);
        fetchMachines();
      } catch (error) {
        console.error('Error deleting machine:', error);
        alert('Failed to delete machine');
      }
    }
  };
  
  const handleSave = async (machineData) => {
    try {
      if (editingMachine) {
        await machinesAPI.update(editingMachine.machine_id, machineData);
      } else {
        await machinesAPI.create(machineData);
      }
      setShowModal(false);
      fetchMachines();
    } catch (error) {
      console.error('Error saving machine:', error);
      alert('Failed to save machine');
    }
  };
  
  const getMaintenanceStatusColor = (machine) => {
    if (machine.is_overdue) return 'critical';
    if (machine.days_until_maintenance <= 7) return 'warning';
    return 'normal';
  };
  
  if (loading) {
    return <div className="loading">Loading machines...</div>;
  }
  
  return (
    <div className="machines-page">
      <div className="page-header">
        <h2>Machines Management</h2>
        <button className="btn-primary" onClick={handleCreate}>
          <FiPlus /> Add Machine
        </button>
      </div>
      
      <div className="filters-bar">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search machines..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="filter-select"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="Operational">Operational</option>
          <option value="Needs Maintenance">Needs Maintenance</option>
          <option value="Under Maintenance">Under Maintenance</option>
        </select>
      </div>
      
      <div className="card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Location</th>
                <th>Last Maintenance</th>
                <th>Next Maintenance</th>
                <th>Interval (Days)</th>
                <th>Status</th>
                <th>Maintenance Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMachines.length === 0 ? (
                <tr>
                  <td colSpan="9" className="empty-state">
                    No machines found
                  </td>
                </tr>
              ) : (
                filteredMachines.map((machine) => (
                  <tr key={machine.machine_id}>
                    <td>
                      <Link to={`/machines/${machine.machine_id}`}>
                        #{machine.machine_id}
                      </Link>
                    </td>
                    <td>
                      <strong>{machine.name}</strong>
                    </td>
                    <td>{machine.location}</td>
                    <td>{new Date(machine.last_maintenance_date).toLocaleDateString()}</td>
                    <td>{new Date(machine.next_maintenance_date).toLocaleDateString()}</td>
                    <td>{machine.maintenance_interval_days}</td>
                    <td>
                      <span className={`status-badge status-${machine.status.toLowerCase().replace(' ', '-')}`}>
                        {machine.status}
                      </span>
                    </td>
                    <td>
                      <span className={`maintenance-status ${getMaintenanceStatusColor(machine)}`}>
                        {machine.is_overdue 
                          ? `Overdue by ${Math.abs(machine.days_until_maintenance)} days`
                          : `Due in ${machine.days_until_maintenance} days`
                        }
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-icon"
                          onClick={() => handleEdit(machine)}
                          title="Edit"
                        >
                          <FiEdit2 />
                        </button>
                        <button 
                          className="btn-icon btn-danger"
                          onClick={() => handleDelete(machine.machine_id)}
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
        <MachineModal
          machine={editingMachine}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

export default Machines;
