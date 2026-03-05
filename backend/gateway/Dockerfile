FROM python:3.11-slim

WORKDIR /app

# Copy requirements and install dependencies
COPY backend/gateway/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy service code
COPY backend/gateway/ .

EXPOSE 5000

CMD ["python", "app.py"]
