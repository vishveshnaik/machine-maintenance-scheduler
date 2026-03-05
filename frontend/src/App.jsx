import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { FiHome, FiSettings, FiCheckSquare, FiBarChart2 } from 'react-icons/fi';
import Dashboard from './pages/Dashboard';
import Machines from './pages/Machines';
import Tasks from './pages/Tasks';
import MachineDetail from './pages/MachineDetail';
import './styles/App.css';

function Navigation() {
  const location = useLocation();
  
  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };
  
  return (
    <nav className="navbar">
      <div className="nav-brand">
        <FiSettings className="brand-icon" />
        <h1>Maintenance Scheduler</h1>
      </div>
      <div className="nav-links">
        <Link to="/" className={`nav-link ${isActive('/')}`}>
          <FiHome />
          <span>Dashboard</span>
        </Link>
        <Link to="/machines" className={`nav-link ${isActive('/machines')}`}>
          <FiSettings />
          <span>Machines</span>
        </Link>
        <Link to="/tasks" className={`nav-link ${isActive('/tasks')}`}>
          <FiCheckSquare />
          <span>Tasks</span>
        </Link>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="app">
        <Navigation />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/machines" element={<Machines />} />
            <Route path="/machines/:id" element={<MachineDetail />} />
            <Route path="/tasks" element={<Tasks />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
