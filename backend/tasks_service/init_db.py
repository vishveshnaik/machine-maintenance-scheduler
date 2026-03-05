from app import app, db, Task
from datetime import datetime
import csv
import os

def init_database():
    """Initialize database with sample data"""
    with app.app_context():
        # Create tables
        db.create_all()
        
        # Check if data already exists
        if Task.query.first() is not None:
            print("Database already initialized!")
            return
        
        # Load data from CSV - try multiple possible paths
        possible_paths = [
            os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'machine_tasks.csv'),
            os.path.join(os.path.dirname(__file__), 'data', 'machine_tasks.csv'),
            '/app/data/machine_tasks.csv'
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
                completed_on = None
                if row['completed_on']:
                    try:
                        completed_on = datetime.strptime(row['completed_on'], '%Y-%m-%d').date()
                    except:
                        pass
                
                task = Task(
                    task_id=int(row['task_id']),
                    machine_id=int(row['machine_id']),
                    task_description=row['task_description'],
                    scheduled_date=datetime.strptime(row['scheduled_date'], '%Y-%m-%d').date(),
                    status=row['status'],
                    completed_on=completed_on,
                    priority='Medium'
                )
                db.session.add(task)
        
        db.session.commit()
        print(f"Database initialized with {Task.query.count()} tasks!")

if __name__ == '__main__':
    init_database()
