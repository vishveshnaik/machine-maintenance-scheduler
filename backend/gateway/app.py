from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
import os

app = Flask(__name__)
CORS(app)

# Microservice URLs
MACHINES_SERVICE_URL = os.environ.get('MACHINES_SERVICE_URL', 'http://localhost:5001')
TASKS_SERVICE_URL = os.environ.get('TASKS_SERVICE_URL', 'http://localhost:5002')

def forward_request(service_url, path, method='GET', data=None):
    """Forward request to appropriate microservice"""
    url = f"{service_url}{path}"
    
    try:
        if method == 'GET':
            response = requests.get(url, params=request.args)
        elif method == 'POST':
            response = requests.post(url, json=data or request.json)
        elif method == 'PUT':
            response = requests.put(url, json=data or request.json)
        elif method == 'DELETE':
            response = requests.delete(url)
        else:
            return jsonify({'error': 'Method not supported'}), 405
        
        return response.json(), response.status_code
    except requests.exceptions.RequestException as e:
        return jsonify({'error': f'Service unavailable: {str(e)}'}), 503

# Machine routes
@app.route('/api/machines', methods=['GET', 'POST'])
def machines():
    if request.method == 'GET':
        return forward_request(MACHINES_SERVICE_URL, '/api/machines', 'GET')
    else:
        return forward_request(MACHINES_SERVICE_URL, '/api/machines', 'POST')

@app.route('/api/machines/<int:machine_id>', methods=['GET', 'PUT', 'DELETE'])
def machine_detail(machine_id):
    return forward_request(MACHINES_SERVICE_URL, f'/api/machines/{machine_id}', request.method)

@app.route('/api/machines/overdue', methods=['GET'])
def machines_overdue():
    return forward_request(MACHINES_SERVICE_URL, '/api/machines/overdue', 'GET')

@app.route('/api/machines/due-soon', methods=['GET'])
def machines_due_soon():
    return forward_request(MACHINES_SERVICE_URL, '/api/machines/due-soon', 'GET')

@app.route('/api/machines/statistics', methods=['GET'])
def machines_statistics():
    return forward_request(MACHINES_SERVICE_URL, '/api/machines/statistics', 'GET')

# Task routes
@app.route('/api/tasks', methods=['GET', 'POST'])
def tasks():
    if request.method == 'GET':
        return forward_request(TASKS_SERVICE_URL, '/api/tasks', 'GET')
    else:
        return forward_request(TASKS_SERVICE_URL, '/api/tasks', 'POST')

@app.route('/api/tasks/<int:task_id>', methods=['GET', 'PUT', 'DELETE'])
def task_detail(task_id):
    return forward_request(TASKS_SERVICE_URL, f'/api/tasks/{task_id}', request.method)

@app.route('/api/tasks/upcoming', methods=['GET'])
def tasks_upcoming():
    return forward_request(TASKS_SERVICE_URL, '/api/tasks/upcoming', 'GET')

@app.route('/api/tasks/overdue', methods=['GET'])
def tasks_overdue():
    return forward_request(TASKS_SERVICE_URL, '/api/tasks/overdue', 'GET')

@app.route('/api/tasks/by-machine/<int:machine_id>', methods=['GET'])
def tasks_by_machine(machine_id):
    return forward_request(TASKS_SERVICE_URL, f'/api/tasks/by-machine/{machine_id}', 'GET')

@app.route('/api/tasks/statistics', methods=['GET'])
def tasks_statistics():
    return forward_request(TASKS_SERVICE_URL, '/api/tasks/statistics', 'GET')

@app.route('/api/tasks/schedule-auto/<int:machine_id>', methods=['POST'])
def schedule_auto(machine_id):
    return forward_request(TASKS_SERVICE_URL, f'/api/tasks/schedule-auto/{machine_id}', 'POST')

# Dashboard endpoint - aggregates data from multiple services
@app.route('/api/dashboard', methods=['GET'])
def dashboard():
    """Get aggregated dashboard data from all services"""
    try:
        machines_stats = requests.get(f'{MACHINES_SERVICE_URL}/api/machines/statistics').json()
        tasks_stats = requests.get(f'{TASKS_SERVICE_URL}/api/tasks/statistics').json()
        overdue_machines = requests.get(f'{MACHINES_SERVICE_URL}/api/machines/overdue').json()
        overdue_tasks = requests.get(f'{TASKS_SERVICE_URL}/api/tasks/overdue').json()
        
        return jsonify({
            'machines': machines_stats,
            'tasks': tasks_stats,
            'overdue_machines': overdue_machines,
            'overdue_tasks': overdue_tasks,
            'alerts': {
                'critical': len(overdue_machines) + len(overdue_tasks),
                'warning': machines_stats.get('due_soon_count', 0)
            }
        }), 200
    except Exception as e:
        return jsonify({'error': f'Failed to fetch dashboard data: {str(e)}'}), 503

# Health check
@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    services_status = {}
    
    try:
        machines_health = requests.get(f'{MACHINES_SERVICE_URL}/health', timeout=2).json()
        services_status['machines_service'] = machines_health['status']
    except:
        services_status['machines_service'] = 'unhealthy'
    
    try:
        tasks_health = requests.get(f'{TASKS_SERVICE_URL}/health', timeout=2).json()
        services_status['tasks_service'] = tasks_health['status']
    except:
        services_status['tasks_service'] = 'unhealthy'
    
    overall_healthy = all(status == 'healthy' for status in services_status.values())
    
    return jsonify({
        'status': 'healthy' if overall_healthy else 'degraded',
        'service': 'api-gateway',
        'services': services_status
    }), 200 if overall_healthy else 503

@app.route('/', methods=['GET'])
def index():
    """API information"""
    return jsonify({
        'name': 'Machine Maintenance Scheduler API Gateway',
        'version': '1.0.0',
        'endpoints': {
            'machines': '/api/machines',
            'tasks': '/api/tasks',
            'dashboard': '/api/dashboard',
            'health': '/health'
        }
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
