from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timedelta
import os
import requests

app = Flask(__name__)
CORS(app)

# Database configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'tasks.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Machine service URL (for inter-service communication)
MACHINES_SERVICE_URL = os.environ.get('MACHINES_SERVICE_URL', 'http://localhost:5001')

# Task Model
class Task(db.Model):
    __tablename__ = 'tasks'
    
    task_id = db.Column(db.Integer, primary_key=True)
    machine_id = db.Column(db.Integer, nullable=False)
    task_description = db.Column(db.String(500), nullable=False)
    scheduled_date = db.Column(db.Date, nullable=False)
    status = db.Column(db.String(50), nullable=False)
    completed_on = db.Column(db.Date, nullable=True)
    priority = db.Column(db.String(20), default='Medium')
    assigned_to = db.Column(db.String(100), nullable=True)
    estimated_duration_hours = db.Column(db.Float, default=2.0)
    notes = db.Column(db.Text, nullable=True)
    
    def to_dict(self):
        days_until_due = (self.scheduled_date - datetime.now().date()).days if self.status != 'Completed' else None
        
        return {
            'task_id': self.task_id,
            'machine_id': self.machine_id,
            'task_description': self.task_description,
            'scheduled_date': self.scheduled_date.isoformat(),
            'status': self.status,
            'completed_on': self.completed_on.isoformat() if self.completed_on else None,
            'priority': self.priority,
            'assigned_to': self.assigned_to,
            'estimated_duration_hours': self.estimated_duration_hours,
            'notes': self.notes,
            'days_until_due': days_until_due,
            'is_overdue': days_until_due < 0 if days_until_due is not None else False
        }

# Routes
@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    """Get all tasks with optional filtering"""
    machine_id = request.args.get('machine_id', type=int)
    status = request.args.get('status')
    priority = request.args.get('priority')
    
    query = Task.query
    
    if machine_id:
        query = query.filter_by(machine_id=machine_id)
    if status:
        query = query.filter_by(status=status)
    if priority:
        query = query.filter_by(priority=priority)
    
    tasks = query.order_by(Task.scheduled_date).all()
    return jsonify([task.to_dict() for task in tasks])

@app.route('/api/tasks/<int:task_id>', methods=['GET'])
def get_task(task_id):
    """Get a specific task by ID"""
    task = Task.query.get_or_404(task_id)
    return jsonify(task.to_dict())

@app.route('/api/tasks', methods=['POST'])
def create_task():
    """Create a new task"""
    data = request.json
    
    new_task = Task(
        machine_id=data['machine_id'],
        task_description=data['task_description'],
        scheduled_date=datetime.strptime(data['scheduled_date'], '%Y-%m-%d').date(),
        status=data.get('status', 'Scheduled'),
        priority=data.get('priority', 'Medium'),
        assigned_to=data.get('assigned_to'),
        estimated_duration_hours=data.get('estimated_duration_hours', 2.0),
        notes=data.get('notes')
    )
    
    db.session.add(new_task)
    db.session.commit()
    
    return jsonify(new_task.to_dict()), 201

@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    """Update a task"""
    task = Task.query.get_or_404(task_id)
    data = request.json
    
    if 'task_description' in data:
        task.task_description = data['task_description']
    if 'scheduled_date' in data:
        task.scheduled_date = datetime.strptime(data['scheduled_date'], '%Y-%m-%d').date()
    if 'status' in data:
        task.status = data['status']
        # If marked as completed, set completion date
        if data['status'] == 'Completed' and not task.completed_on:
            task.completed_on = datetime.now().date()
    if 'priority' in data:
        task.priority = data['priority']
    if 'assigned_to' in data:
        task.assigned_to = data['assigned_to']
    if 'estimated_duration_hours' in data:
        task.estimated_duration_hours = data['estimated_duration_hours']
    if 'notes' in data:
        task.notes = data['notes']
    if 'completed_on' in data and data['completed_on']:
        task.completed_on = datetime.strptime(data['completed_on'], '%Y-%m-%d').date()
    
    db.session.commit()
    return jsonify(task.to_dict())

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    """Delete a task"""
    task = Task.query.get_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    return jsonify({'message': 'Task deleted successfully'}), 200

@app.route('/api/tasks/upcoming', methods=['GET'])
def get_upcoming_tasks():
    """Get upcoming tasks within specified days"""
    days = request.args.get('days', 14, type=int)
    end_date = datetime.now().date() + timedelta(days=days)
    
    tasks = Task.query.filter(
        Task.scheduled_date <= end_date,
        Task.status != 'Completed'
    ).order_by(Task.scheduled_date).all()
    
    return jsonify([task.to_dict() for task in tasks])

@app.route('/api/tasks/overdue', methods=['GET'])
def get_overdue_tasks():
    """Get overdue tasks"""
    today = datetime.now().date()
    
    tasks = Task.query.filter(
        Task.scheduled_date < today,
        Task.status != 'Completed'
    ).order_by(Task.scheduled_date).all()
    
    return jsonify([task.to_dict() for task in tasks])

@app.route('/api/tasks/by-machine/<int:machine_id>', methods=['GET'])
def get_tasks_by_machine(machine_id):
    """Get all tasks for a specific machine"""
    include_completed = request.args.get('include_completed', 'false').lower() == 'true'
    
    query = Task.query.filter_by(machine_id=machine_id)
    
    if not include_completed:
        query = query.filter(Task.status != 'Completed')
    
    tasks = query.order_by(Task.scheduled_date.desc()).all()
    return jsonify([task.to_dict() for task in tasks])

@app.route('/api/tasks/statistics', methods=['GET'])
def get_statistics():
    """Get task statistics"""
    total = Task.query.count()
    
    status_counts = {}
    for status in ['Scheduled', 'Pending', 'In Progress', 'Completed']:
        count = Task.query.filter_by(status=status).count()
        status_counts[status] = count
    
    today = datetime.now().date()
    overdue_count = Task.query.filter(
        Task.scheduled_date < today,
        Task.status != 'Completed'
    ).count()
    
    end_date = today + timedelta(days=7)
    due_this_week = Task.query.filter(
        Task.scheduled_date >= today,
        Task.scheduled_date <= end_date,
        Task.status != 'Completed'
    ).count()
    
    return jsonify({
        'total_tasks': total,
        'status_breakdown': status_counts,
        'overdue_count': overdue_count,
        'due_this_week': due_this_week
    })

@app.route('/api/tasks/schedule-auto/<int:machine_id>', methods=['POST'])
def schedule_auto_maintenance(machine_id):
    """Automatically schedule maintenance task for a machine"""
    try:
        # Get machine details from machines service
        response = requests.get(f'{MACHINES_SERVICE_URL}/api/machines/{machine_id}')
        
        if response.status_code == 200:
            machine = response.json()
            
            # Calculate next maintenance date
            last_maintenance = datetime.strptime(machine['last_maintenance_date'], '%Y-%m-%d').date()
            interval = machine['maintenance_interval_days']
            next_date = last_maintenance + timedelta(days=interval)
            
            # Create new task
            new_task = Task(
                machine_id=machine_id,
                task_description=f"Scheduled maintenance for {machine['name']}",
                scheduled_date=next_date,
                status='Scheduled',
                priority='High',
                estimated_duration_hours=4.0,
                notes='Auto-generated maintenance task'
            )
            
            db.session.add(new_task)
            db.session.commit()
            
            return jsonify(new_task.to_dict()), 201
        else:
            return jsonify({'error': 'Machine not found'}), 404
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'service': 'tasks-service'})

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=5002)
