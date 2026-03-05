from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timedelta
import os

app = Flask(__name__)
CORS(app)

# Database configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'machines.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Machine Model
class Machine(db.Model):
    __tablename__ = 'machines'
    
    machine_id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    location = db.Column(db.String(200), nullable=False)
    last_maintenance_date = db.Column(db.Date, nullable=False)
    maintenance_interval_days = db.Column(db.Integer, nullable=False)
    status = db.Column(db.String(50), nullable=False)
    
    def to_dict(self):
        next_maintenance = self.last_maintenance_date + timedelta(days=self.maintenance_interval_days)
        days_until_maintenance = (next_maintenance - datetime.now().date()).days
        
        return {
            'machine_id': self.machine_id,
            'name': self.name,
            'location': self.location,
            'last_maintenance_date': self.last_maintenance_date.isoformat(),
            'maintenance_interval_days': self.maintenance_interval_days,
            'status': self.status,
            'next_maintenance_date': next_maintenance.isoformat(),
            'days_until_maintenance': days_until_maintenance,
            'is_overdue': days_until_maintenance < 0
        }

# Routes
@app.route('/api/machines', methods=['GET'])
def get_machines():
    """Get all machines"""
    machines = Machine.query.all()
    return jsonify([machine.to_dict() for machine in machines])

@app.route('/api/machines/<int:machine_id>', methods=['GET'])
def get_machine(machine_id):
    """Get a specific machine by ID"""
    machine = Machine.query.get_or_404(machine_id)
    return jsonify(machine.to_dict())

@app.route('/api/machines', methods=['POST'])
def create_machine():
    """Create a new machine"""
    data = request.json
    
    new_machine = Machine(
        name=data['name'],
        location=data['location'],
        last_maintenance_date=datetime.strptime(data['last_maintenance_date'], '%Y-%m-%d').date(),
        maintenance_interval_days=data['maintenance_interval_days'],
        status=data.get('status', 'Operational')
    )
    
    db.session.add(new_machine)
    db.session.commit()
    
    return jsonify(new_machine.to_dict()), 201

@app.route('/api/machines/<int:machine_id>', methods=['PUT'])
def update_machine(machine_id):
    """Update a machine"""
    machine = Machine.query.get_or_404(machine_id)
    data = request.json
    
    if 'name' in data:
        machine.name = data['name']
    if 'location' in data:
        machine.location = data['location']
    if 'last_maintenance_date' in data:
        machine.last_maintenance_date = datetime.strptime(data['last_maintenance_date'], '%Y-%m-%d').date()
    if 'maintenance_interval_days' in data:
        machine.maintenance_interval_days = data['maintenance_interval_days']
    if 'status' in data:
        machine.status = data['status']
    
    db.session.commit()
    return jsonify(machine.to_dict())

@app.route('/api/machines/<int:machine_id>', methods=['DELETE'])
def delete_machine(machine_id):
    """Delete a machine"""
    machine = Machine.query.get_or_404(machine_id)
    db.session.delete(machine)
    db.session.commit()
    return jsonify({'message': 'Machine deleted successfully'}), 200

@app.route('/api/machines/overdue', methods=['GET'])
def get_overdue_machines():
    """Get machines that are overdue for maintenance"""
    machines = Machine.query.all()
    overdue = [m.to_dict() for m in machines if m.to_dict()['is_overdue']]
    return jsonify(overdue)

@app.route('/api/machines/due-soon', methods=['GET'])
def get_due_soon_machines():
    """Get machines due for maintenance within next 7 days"""
    days = request.args.get('days', 7, type=int)
    machines = Machine.query.all()
    due_soon = [m.to_dict() for m in machines 
                if 0 <= m.to_dict()['days_until_maintenance'] <= days]
    return jsonify(due_soon)

@app.route('/api/machines/statistics', methods=['GET'])
def get_statistics():
    """Get overall statistics"""
    machines = Machine.query.all()
    total = len(machines)
    
    status_counts = {}
    overdue_count = 0
    due_soon_count = 0
    
    for machine in machines:
        machine_dict = machine.to_dict()
        status = machine_dict['status']
        status_counts[status] = status_counts.get(status, 0) + 1
        
        if machine_dict['is_overdue']:
            overdue_count += 1
        elif 0 <= machine_dict['days_until_maintenance'] <= 7:
            due_soon_count += 1
    
    return jsonify({
        'total_machines': total,
        'status_breakdown': status_counts,
        'overdue_count': overdue_count,
        'due_soon_count': due_soon_count
    })

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'service': 'machines-service'})

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=5001)
