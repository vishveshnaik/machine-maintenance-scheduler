FROM python:3.11-slim

WORKDIR /app

# Copy requirements and install dependencies
COPY backend/machines_service/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy service code
COPY backend/machines_service/ .

# Copy data directory
COPY data/ /app/data/

EXPOSE 5001

CMD ["python", "app.py"]
