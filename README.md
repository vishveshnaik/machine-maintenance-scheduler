# Machine Maintenance Scheduler

A comprehensive end-to-end maintenance scheduling system built with a microservices architecture. This application manages maintenance tasks for machines in a manufacturing plant environment.

## 🎯 Project Overview

The Machine Maintenance Scheduler is a robust web application that allows users to:
- **Display Status**: View detailed status for any selected machine
- **Schedule Tasks**: Create and schedule new maintenance tasks for machines
- **Query Due Tasks**: View upcoming and overdue maintenance tasks
- **Update Records**: Modify maintenance records and task statuses
- **Dashboard**: Get real-time insights with an aggregated dashboard
- **Auto-Schedule**: Automatically schedule maintenance based on intervals

## 🏗️ Architecture

This project implements a **microservices architecture** with the following components:

### Backend Services

1. **Machines Service** (Port 5001)
   - Manages machine inventory and maintenance schedules
   - Tracks maintenance intervals and overdue machines
   - Provides machine statistics

2. **Tasks Service** (Port 5002)
   - Handles maintenance task scheduling and tracking
   - Manages task priorities, assignments, and completion
   - Inter-service communication with Machines Service

3. **API Gateway** (Port 5000)
   - Routes requests to appropriate microservices
   - Aggregates data from multiple services
   - Provides unified API interface

### Frontend

- **React Application** with modern UI/UX
- Built with Vite for fast development
- Responsive design with custom CSS
- Real-time data updates

## 📁 Project Structure

```
machine-maintenance-scheduler/
├── backend/
│   ├── machines_service/
│   │   ├── app.py              # Main Flask application
│   │   ├── init_db.py          # Database initialization
│   │   ├── requirements.txt    # Python dependencies
│   │   └── Dockerfile
│   ├── tasks_service/
│   │   ├── app.py              # Main Flask application
│   │   ├── init_db.py          # Database initialization
│   │   ├── requirements.txt    # Python dependencies
│   │   └── Dockerfile
│   └── gateway/
│       ├── app.py              # API Gateway
│       ├── requirements.txt    # Python dependencies
│       └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── pages/              # Page components
│   │   ├── services/           # API services
│   │   └── styles/             # CSS stylesheets
│   ├── package.json
│   ├── vite.config.js
│   ├── nginx.conf
│   └── Dockerfile
├── data/
│   ├── machines.csv            # Machine data
│   └── machine_tasks.csv       # Task data
├── docker-compose.yml          # Docker orchestration
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- **Docker & Docker Compose** (recommended)
  - OR -
- **Python 3.11+** and **Node.js 18+** (for local development)

### Option 1: Docker (Recommended)

1. **Clone the repository** (or navigate to the project directory)

2. **Start all services with Docker Compose:**
   ```bash
   docker-compose up --build
   ```

3. **Initialize databases:**
   ```bash
   # In separate terminal windows
   docker exec -it machines-service python init_db.py
   docker exec -it tasks-service python init_db.py
   ```

4. **Access the application:**
   - Frontend: http://localhost
   - API Gateway: http://localhost:5000
   - Machines Service: http://localhost:5001
   - Tasks Service: http://localhost:5002

### Option 2: Local Development

#### Backend Setup

1. **Machines Service:**
   ```bash
   cd backend/machines_service
   pip install -r requirements.txt
   python init_db.py
   python app.py
   ```

2. **Tasks Service:**
   ```bash
   cd backend/tasks_service
   pip install -r requirements.txt
   python init_db.py
   python app.py
   ```

3. **API Gateway:**
   ```bash
   cd backend/gateway
   pip install -r requirements.txt
   python app.py
   ```

#### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The application will be available at http://localhost:3000

## 📚 API Documentation

### Machines Service API

#### Get All Machines
```
GET /api/machines
Response: Array of machine objects with maintenance status
```

#### Get Machine by ID
```
GET /api/machines/{id}
Response: Machine object with calculated next maintenance date
```

#### Create Machine
```
POST /api/machines
Body: {
  "name": "string",
  "location": "string",
  "last_maintenance_date": "YYYY-MM-DD",
  "maintenance_interval_days": number,
  "status": "string"
}
```

#### Update Machine
```
PUT /api/machines/{id}
Body: Partial machine object
```

#### Delete Machine
```
DELETE /api/machines/{id}
```

#### Get Overdue Machines
```
GET /api/machines/overdue
Response: Array of machines past their maintenance due date
```

#### Get Machines Due Soon
```
GET /api/machines/due-soon?days=7
Response: Array of machines due within specified days
```

#### Get Machine Statistics
```
GET /api/machines/statistics
Response: {
  "total_machines": number,
  "status_breakdown": object,
  "overdue_count": number,
  "due_soon_count": number
}
```

### Tasks Service API

#### Get All Tasks
```
GET /api/tasks?machine_id=1&status=Scheduled&priority=High
Response: Array of task objects (supports filtering)
```

#### Get Task by ID
```
GET /api/tasks/{id}
Response: Task object
```

#### Create Task
```
POST /api/tasks
Body: {
  "machine_id": number,
  "task_description": "string",
  "scheduled_date": "YYYY-MM-DD",
  "status": "string",
  "priority": "string",
  "assigned_to": "string",
  "estimated_duration_hours": number,
  "notes": "string"
}
```

#### Update Task
```
PUT /api/tasks/{id}
Body: Partial task object
```

#### Delete Task
```
DELETE /api/tasks/{id}
```

#### Get Upcoming Tasks
```
GET /api/tasks/upcoming?days=14
Response: Array of tasks due within specified days
```

#### Get Overdue Tasks
```
GET /api/tasks/overdue
Response: Array of tasks past their scheduled date
```

#### Get Tasks by Machine
```
GET /api/tasks/by-machine/{machine_id}?include_completed=false
Response: Array of tasks for specific machine
```

#### Auto-Schedule Task
```
POST /api/tasks/schedule-auto/{machine_id}
Response: Newly created task based on machine's maintenance interval
```

#### Get Task Statistics
```
GET /api/tasks/statistics
Response: {
  "total_tasks": number,
  "status_breakdown": object,
  "overdue_count": number,
  "due_this_week": number
}
```

### Gateway API

All machine and task endpoints are available through the gateway at port 5000.

#### Dashboard Endpoint
```
GET /api/dashboard
Response: Aggregated data from all services including:
  - Machine statistics
  - Task statistics
  - Overdue machines and tasks
  - Alert counts
```

## 🎨 Features

### Dashboard
- Real-time statistics cards
- Overdue machines table
- Upcoming tasks (next 7 days)
- Overdue tasks alerts

### Machines Management
- List all machines with search and filter
- View maintenance status (overdue/due soon/normal)
- Add, edit, and delete machines
- Calculate next maintenance dates automatically

### Machine Detail View
- Comprehensive machine information
- Maintenance schedule timeline
- All tasks for the machine
- Quick status updates
- Auto-schedule maintenance button

### Tasks Management
- Filter by status and priority
- Create and edit tasks
- Assign tasks to technicians
- Track completion status
- Overdue task highlighting

## 🔧 Technology Stack

### Backend
- **Python 3.11**
- **Flask** - Web framework
- **Flask-SQLAlchemy** - ORM
- **Flask-CORS** - Cross-origin support
- **SQLite** - Database (easily replaceable with PostgreSQL/MySQL)
- **Requests** - Inter-service communication

### Frontend
- **React 18** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **React Icons** - Icon library
- **Vite** - Build tool

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Web server for frontend

## 🌟 Advanced Features

1. **Inter-Service Communication**: Tasks service communicates with Machines service for auto-scheduling
2. **Health Checks**: All services expose health endpoints
3. **Calculated Fields**: Automatic calculation of next maintenance dates and overdue status
4. **Responsive Design**: Modern, mobile-friendly UI
5. **Real-time Updates**: Instant status updates and data refresh
6. **Search & Filter**: Advanced filtering on all list views
7. **Modal Forms**: User-friendly data entry with validation
8. **Status Management**: Quick status updates directly from tables

## 📝 Data Models

### Machine
- `machine_id`: Unique identifier
- `name`: Machine name
- `location`: Physical location
- `last_maintenance_date`: Date of last maintenance
- `maintenance_interval_days`: Days between maintenance
- `status`: Current operational status
- `next_maintenance_date`: Calculated field
- `days_until_maintenance`: Calculated field
- `is_overdue`: Calculated boolean

### Task
- `task_id`: Unique identifier
- `machine_id`: Reference to machine
- `task_description`: Description of maintenance task
- `scheduled_date`: When task is scheduled
- `status`: Task status (Scheduled/Pending/In Progress/Completed)
- `completed_on`: Completion date (if completed)
- `priority`: Task priority (Low/Medium/High)
- `assigned_to`: Assigned technician
- `estimated_duration_hours`: Estimated time to complete
- `notes`: Additional notes
- `days_until_due`: Calculated field
- `is_overdue`: Calculated boolean

## 🔒 Environment Variables

### Gateway Service
- `MACHINES_SERVICE_URL`: URL of machines service (default: http://localhost:5001)
- `TASKS_SERVICE_URL`: URL of tasks service (default: http://localhost:5002)

### Tasks Service
- `MACHINES_SERVICE_URL`: URL of machines service (default: http://localhost:5001)

### Frontend
- `VITE_API_URL`: API Gateway URL (default: http://localhost:5000)

## 🐛 Troubleshooting

### Services not starting
- Ensure Docker and Docker Compose are installed
- Check if ports 80, 5000, 5001, 5002 are available
- Review logs: `docker-compose logs -f [service-name]`

### Database not initialized
- Run initialization scripts:
  ```bash
  docker exec -it machines-service python init_db.py
  docker exec -it tasks-service python init_db.py
  ```

### CORS errors
- Ensure API Gateway is running
- Check frontend is using correct API URL

## 📄 License

This project is provided as-is for case study purposes.

## 👨‍💻 Development Notes

### Out-of-the-Box Thinking Features:
1. **Auto-scheduling**: Automatically calculate and schedule maintenance based on intervals
2. **Inter-service communication**: Tasks service fetches machine data for intelligent scheduling
3. **Aggregated dashboard**: Single endpoint that combines data from multiple services
4. **Calculated fields**: Real-time calculation of maintenance status without storing redundant data
5. **Quick status updates**: Direct status changes from list views for efficiency
6. **Advanced filtering**: Multiple filter options for better data management
7. **Health monitoring**: Built-in health checks for all microservices

### Extensibility:
- Easy to add more microservices (e.g., Notifications, Reporting)
- Database can be swapped (SQLite → PostgreSQL/MySQL)
- Authentication/Authorization can be added at gateway level
- Monitoring and logging can be integrated
- Message queue can be added for async operations
