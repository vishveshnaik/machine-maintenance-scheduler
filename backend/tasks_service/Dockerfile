FROM python:3.11-slim

WORKDIR /app

# Copy requirements and install dependencies
COPY backend/tasks_service/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy service code
COPY backend/tasks_service/ .

# Copy data directory
COPY data/ /app/data/

EXPOSE 5002

CMD ["python", "app.py"]
