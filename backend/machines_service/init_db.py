from app import app, db, Machine
from datetime import datetime
import csv
import os

def init_database():
    """Initialize database with sample data"""
    with app.app_context():
        # Create tables
        db.create_all()
        
        # Check if data already exists
        if Machine.query.first() is not None:
            print("Database already initialized!")
            return
        
        # Load data from CSV - try multiple possible paths
        possible_paths = [
            os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'machines.csv'),
            os.path.join(os.path.dirname(__file__), 'data', 'machines.csv'),
            '/app/data/machines.csv'
        ]
        
        csv_path = None
        for path in possible_paths:
            if os.path.exists(path):
                csv_path = path
                break
        
        if not csv_path:
            print(f"CSV file not found in any of the expected locations")
            print("Creating empty database...")
            return
        
        print(f"Loading data from: {csv_path}")
        
        with open(csv_path, 'r') as file:
            csv_reader = csv.DictReader(file)
            for row in csv_reader:
                machine = Machine(
                    machine_id=int(row['machine_id']),
                    name=row['name'],
                    location=row['location'],
                    last_maintenance_date=datetime.strptime(row['last_maintenance_date'], '%Y-%m-%d').date(),
                    maintenance_interval_days=int(row['maintenance_interval_days']),
                    status=row['status']
                )
                db.session.add(machine)
        
        db.session.commit()
        print(f"Database initialized with {Machine.query.count()} machines!")

if __name__ == '__main__':
    init_database()
