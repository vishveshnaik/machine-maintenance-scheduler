# API Reference

Complete API documentation for the Machine Maintenance Scheduler microservices.

## Base URLs

- **API Gateway**: `http://localhost:5000`
- **Machines Service**: `http://localhost:5001`
- **Tasks Service**: `http://localhost:5002`

---

## Machines Service

### Endpoints

#### `GET /api/machines`
Get all machines with their maintenance status.

**Response:**
```json
[
  {
    "machine_id": 1,
    "name": "Press 101",
    "location": "Plant 1 - Section A",
    "last_maintenance_date": "2025-01-15",
    "maintenance_interval_days": 30,
    "status": "Operational",
    "next_maintenance_date": "2025-02-14",
    "days_until_maintenance": 5,
    "is_overdue": false
  }
]
```

#### `GET /api/machines/{machine_id}`
Get a specific machine by ID.

**Parameters:**
- `machine_id` (path): Machine identifier

**Response:** Single machine object (same structure as above)

#### `POST /api/machines`
Create a new machine.

**Request Body:**
```json
{
  "name": "New Machine",
  "location": "Plant 2 - Section B",
  "last_maintenance_date": "2025-02-01",
  "maintenance_interval_days": 45,
  "status": "Operational"
}
```

**Response:** Created machine object with HTTP 201

#### `PUT /api/machines/{machine_id}`
Update an existing machine.

**Parameters:**
- `machine_id` (path): Machine identifier

**Request Body:** Partial machine object (only fields to update)
```json
{
  "status": "Under Maintenance",
  "last_maintenance_date": "2025-03-01"
}
```

**Response:** Updated machine object

#### `DELETE /api/machines/{machine_id}`
Delete a machine.

**Parameters:**
- `machine_id` (path): Machine identifier

**Response:**
```json
{
  "message": "Machine deleted successfully"
}
```

#### `GET /api/machines/overdue`
Get all machines that are overdue for maintenance.

**Response:** Array of machine objects where `is_overdue` is true

#### `GET /api/machines/due-soon`
Get machines due for maintenance within specified days.

**Query Parameters:**
- `days` (optional, default: 7): Number of days to look ahead

**Response:** Array of machine objects due within the specified timeframe

#### `GET /api/machines/statistics`
Get overall machine statistics.

**Response:**
```json
{
  "total_machines": 10,
  "status_breakdown": {
    "Operational": 6,
    "Needs Maintenance": 3,
    "Under Maintenance": 1
  },
  "overdue_count": 2,
  "due_soon_count": 3
}
```

#### `GET /health`
Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "service": "machines-service"
}
```

---

## Tasks Service

### Endpoints

#### `GET /api/tasks`
Get all tasks with optional filtering.

**Query Parameters:**
- `machine_id` (optional): Filter by machine ID
- `status` (optional): Filter by status
- `priority` (optional): Filter by priority

**Response:**
```json
[
  {
    "task_id": 1,
    "machine_id": 1,
    "task_description": "Replace hydraulic oil",
    "scheduled_date": "2025-08-15",
    "status": "Completed",
    "completed_on": "2025-08-15",
    "priority": "High",
    "assigned_to": "John Doe",
    "estimated_duration_hours": 4.0,
    "notes": "Use premium grade oil",
    "days_until_due": null,
    "is_overdue": false
  }
]
```

#### `GET /api/tasks/{task_id}`
Get a specific task by ID.

**Parameters:**
- `task_id` (path): Task identifier

**Response:** Single task object (same structure as above)

#### `POST /api/tasks`
Create a new task.

**Request Body:**
```json
{
  "machine_id": 1,
  "task_description": "Monthly inspection",
  "scheduled_date": "2025-04-01",
  "status": "Scheduled",
  "priority": "Medium",
  "assigned_to": "Jane Smith",
  "estimated_duration_hours": 2.0,
  "notes": "Check all safety systems"
}
```

**Response:** Created task object with HTTP 201

#### `PUT /api/tasks/{task_id}`
Update an existing task.

**Parameters:**
- `task_id` (path): Task identifier

**Request Body:** Partial task object
```json
{
  "status": "Completed",
  "completed_on": "2025-03-05"
}
```

**Note:** Setting status to "Completed" automatically sets `completed_on` to current date if not provided.

**Response:** Updated task object

#### `DELETE /api/tasks/{task_id}`
Delete a task.

**Parameters:**
- `task_id` (path): Task identifier

**Response:**
```json
{
  "message": "Task deleted successfully"
}
```

#### `GET /api/tasks/upcoming`
Get upcoming tasks within specified days.

**Query Parameters:**
- `days` (optional, default: 14): Number of days to look ahead

**Response:** Array of non-completed tasks scheduled within the timeframe

#### `GET /api/tasks/overdue`
Get all overdue tasks.

**Response:** Array of non-completed tasks past their scheduled date

#### `GET /api/tasks/by-machine/{machine_id}`
Get all tasks for a specific machine.

**Parameters:**
- `machine_id` (path): Machine identifier

**Query Parameters:**
- `include_completed` (optional, default: false): Include completed tasks

**Response:** Array of task objects for the specified machine

#### `POST /api/tasks/schedule-auto/{machine_id}`
Automatically schedule a maintenance task for a machine.

This endpoint communicates with the Machines Service to fetch machine details and calculate the next maintenance date based on the maintenance interval.

**Parameters:**
- `machine_id` (path): Machine identifier

**Response:**
```json
{
  "task_id": 15,
  "machine_id": 1,
  "task_description": "Scheduled maintenance for Press 101",
  "scheduled_date": "2025-02-14",
  "status": "Scheduled",
  "priority": "High",
  "estimated_duration_hours": 4.0,
  "notes": "Auto-generated maintenance task",
  ...
}
```

**HTTP 201** on success, **404** if machine not found

#### `GET /api/tasks/statistics`
Get overall task statistics.

**Response:**
```json
{
  "total_tasks": 17,
  "status_breakdown": {
    "Scheduled": 5,
    "Pending": 3,
    "In Progress": 2,
    "Completed": 7
  },
  "overdue_count": 2,
  "due_this_week": 4
}
```

#### `GET /health`
Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "service": "tasks-service"
}
```

---

## API Gateway

The API Gateway proxies all `/api/machines` and `/api/tasks` requests to their respective services.

### Additional Gateway Endpoints

#### `GET /api/dashboard`
Aggregated dashboard data from multiple services.

**Response:**
```json
{
  "machines": {
    "total_machines": 10,
    "status_breakdown": {...},
    "overdue_count": 2,
    "due_soon_count": 3
  },
  "tasks": {
    "total_tasks": 17,
    "status_breakdown": {...},
    "overdue_count": 2,
    "due_this_week": 4
  },
  "overdue_machines": [...],
  "overdue_tasks": [...],
  "alerts": {
    "critical": 4,
    "warning": 3
  }
}
```

#### `GET /health`
Gateway and downstream services health check.

**Response:**
```json
{
  "status": "healthy",
  "service": "api-gateway",
  "services": {
    "machines_service": "healthy",
    "tasks_service": "healthy"
  }
}
```

**HTTP 200** if all healthy, **503** if any service is down

#### `GET /`
API information endpoint.

**Response:**
```json
{
  "name": "Machine Maintenance Scheduler API Gateway",
  "version": "1.0.0",
  "endpoints": {
    "machines": "/api/machines",
    "tasks": "/api/tasks",
    "dashboard": "/api/dashboard",
    "health": "/health"
  }
}
```

---

## Status Values

### Machine Status
- `Operational`: Machine is working normally
- `Needs Maintenance`: Machine requires maintenance
- `Under Maintenance`: Machine is currently being serviced

### Task Status
- `Scheduled`: Task is scheduled for future date
- `Pending`: Task is waiting to be started
- `In Progress`: Task is currently being worked on
- `Completed`: Task has been finished

### Task Priority
- `Low`: Low priority task
- `Medium`: Medium priority task
- `High`: High priority task

---

## Error Responses

All endpoints return appropriate HTTP status codes:

- **200 OK**: Success
- **201 Created**: Resource created successfully
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error
- **503 Service Unavailable**: Service is down

Error response format:
```json
{
  "error": "Error message description"
}
```

---

## Inter-Service Communication

The Tasks Service communicates with the Machines Service for the auto-schedule feature:

```
Client → Gateway (POST /api/tasks/schedule-auto/1)
         ↓
      Tasks Service
         ↓ (GET machine details)
      Machines Service
         ↓
      Tasks Service (creates task)
         ↓
      Client (returns new task)
```

This demonstrates microservice communication patterns and service orchestration.
