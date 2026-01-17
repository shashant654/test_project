# Deployment & Setup Guide

## Quick Start with Docker Compose

### Prerequisites
- Docker installed (v20.10+)
- Docker Compose installed (v1.29+)
- At least 4GB RAM available

### Quickest Setup

```bash
# 1. Clone/Extract the project
cd supervisor-challenge

# 2. Start all services
docker-compose up -d

# 3. Wait for services to be healthy (30-60 seconds)
docker-compose logs -f

# 4. Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8080
# API Docs: http://localhost:8080/api-docs
```

### Verify Installation

```bash
# Check all services are running
docker-compose ps

# Expected output:
# NAME          STATUS
# backend       Up
# frontend      Up
# mongodb       Up
# qdrant        Up
# simulator     Up
```

## Docker Compose Services

### Service Configuration

#### MongoDB
```yaml
mongodb:
  image: mongo:5.0
  ports:
    - "27017:27017"
  volumes:
    - mongodb_data:/data/db
  environment:
    MONGO_INITDB_DATABASE: zangoh
```
- **Port**: 27017
- **Database**: zangoh
- **Connection String**: mongodb://localhost:27017/zangoh

#### Qdrant Vector Database
```yaml
qdrant:
  image: qdrant/qdrant
  ports:
    - "6333:6333"
  volumes:
    - qdrant_storage:/qdrant/storage
```
- **Port**: 6333
- **API Endpoint**: http://localhost:6333
- **Usage**: Knowledge base vector storage

#### Backend API
```yaml
backend:
  build: ./docker/backend
  ports:
    - "8080:8080"
  environment:
    MONGODB_URI: mongodb://mongodb:27017/zangoh
    QDRANT_URL: http://qdrant:6333
    NODE_ENV: development
  depends_on:
    - mongodb
    - qdrant
```
- **Port**: 8080
- **Health Check**: GET http://localhost:8080/health

#### Frontend
```yaml
frontend:
  build: ./docker/frontend
  ports:
    - "3000:3000"
  environment:
    REACT_APP_API_URL: http://localhost:8080
  depends_on:
    - backend
```
- **Port**: 3000
- **Build Output**: Optimized production build

#### Simulator (Optional)
```yaml
simulator:
  image: zangoh/simulator
  environment:
    API_URL: http://backend:8080
  depends_on:
    - backend
```
- Generates synthetic conversations for testing

## Manual Setup (Without Docker)

### Prerequisites
- Node.js v16+
- npm or yarn
- MongoDB running locally
- Qdrant running locally

### Backend Setup

```bash
cd backend-starter

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
PORT=8080
MONGODB_URI=mongodb://localhost:27017/zangoh
QDRANT_URL=http://localhost:6333
NODE_ENV=development
EOF

# Run database seed (optional)
npm run seed

# Start server
npm run dev

# Server should be running on http://localhost:8080
```

### Frontend Setup

```bash
cd frontend-starter

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
REACT_APP_API_URL=http://localhost:8080
REACT_APP_WS_URL=ws://localhost:8080
EOF

# Start development server
npm start

# Application should open at http://localhost:3000
```

## Production Deployment

### Environment Configuration

#### Backend (.env.production)
```bash
PORT=8080
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/zangoh
QDRANT_URL=https://qdrant.example.com
NODE_ENV=production
JWT_SECRET=your-secret-key
LOG_LEVEL=error
```

#### Frontend (.env.production)
```bash
REACT_APP_API_URL=https://api.example.com
REACT_APP_WS_URL=wss://api.example.com
REACT_APP_ENV=production
```

### Docker Build & Push

```bash
# Build images
docker build -f docker/Dockerfile.backend -t myregistry/supervisor-backend:1.0 .
docker build -f docker/Dockerfile.frontend -t myregistry/supervisor-frontend:1.0 .

# Push to registry
docker push myregistry/supervisor-backend:1.0
docker push myregistry/supervisor-frontend:1.0
```

### Kubernetes Deployment

```yaml
---
# Backend Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: supervisor-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: supervisor-backend
  template:
    metadata:
      labels:
        app: supervisor-backend
    spec:
      containers:
      - name: backend
        image: myregistry/supervisor-backend:1.0
        ports:
        - containerPort: 8080
        env:
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: supervisor-secrets
              key: mongodb-uri
        - name: QDRANT_URL
          value: http://qdrant:6333
        livenessProbe:
          httpGet:
            path: /health
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 10
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
---
# Frontend Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: supervisor-frontend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: supervisor-frontend
  template:
    metadata:
      labels:
        app: supervisor-frontend
    spec:
      containers:
      - name: frontend
        image: myregistry/supervisor-frontend:1.0
        ports:
        - containerPort: 3000
        env:
        - name: REACT_APP_API_URL
          value: https://api.example.com
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
# Services
apiVersion: v1
kind: Service
metadata:
  name: supervisor-backend-service
spec:
  selector:
    app: supervisor-backend
  ports:
  - protocol: TCP
    port: 8080
    targetPort: 8080
  type: LoadBalancer
---
apiVersion: v1
kind: Service
metadata:
  name: supervisor-frontend-service
spec:
  selector:
    app: supervisor-frontend
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3000
  type: LoadBalancer
```

## AWS Deployment with ECS

### ECR Setup
```bash
# Create repositories
aws ecr create-repository --repository-name supervisor-backend
aws ecr create-repository --repository-name supervisor-frontend

# Build and push
docker tag supervisor-backend:latest $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/supervisor-backend:latest
docker push $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/supervisor-backend:latest
```

### RDS Database
```bash
# Create RDS MongoDB instance
aws rds create-db-instance \
  --db-instance-identifier supervisor-db \
  --db-instance-class db.t3.medium \
  --engine mongo \
  --allocated-storage 100
```

### ECS Task Definition
```json
{
  "family": "supervisor-backend",
  "containerDefinitions": [
    {
      "name": "supervisor-backend",
      "image": "ACCOUNT_ID.dkr.ecr.REGION.amazonaws.com/supervisor-backend:latest",
      "portMappings": [
        {
          "containerPort": 8080,
          "hostPort": 8080,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "MONGODB_URI",
          "value": "mongodb+srv://user:pass@cluster.mongodb.net/zangoh"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/supervisor-backend",
          "awslogs-region": "REGION"
        }
      }
    }
  ],
  "requiresCompatibilities": ["FARGATE"],
  "networkMode": "awsvpc",
  "cpu": "512",
  "memory": "1024"
}
```

## Monitoring & Logging

### CloudWatch Logs
```bash
# View logs
aws logs tail /ecs/supervisor-backend --follow

# Create log group
aws logs create-log-group --log-group-name /ecs/supervisor-backend
```

### Application Performance Monitoring
```javascript
// Integration with APM tool
const newRelic = require('newrelic');

app.use((req, res, next) => {
  const transaction = newRelic.getTransaction();
  
  res.on('finish', () => {
    newRelic.recordMetric('Custom/response-time', res.responseTime);
  });
  
  next();
});
```

## Backup & Recovery

### MongoDB Backup
```bash
# Full backup
mongodump --uri "mongodb://localhost:27017/zangoh" \
  --out /backups/zangoh-$(date +%Y%m%d)

# Backup specific collection
mongodump --uri "mongodb://localhost:27017/zangoh" \
  --collection conversations \
  --out /backups

# Restore
mongorestore --uri "mongodb://localhost:27017/zangoh" \
  /backups/zangoh-20230101
```

### Qdrant Backup
```bash
# Create snapshot
curl -X POST "http://localhost:6333/snapshots"

# Download snapshot
curl -X GET "http://localhost:6333/snapshots" | jq '.result[0].name'

# Restore from snapshot
curl -X PUT "http://localhost:6333/snapshots/restore" \
  -H "Content-Type: application/json" \
  -d '{"snapshot": "snapshot-name"}'
```

## Health Checks & Monitoring

### Backend Health Check
```bash
curl http://localhost:8080/health

# Expected response:
# {"status":"ok","timestamp":"2024-01-17T..."}
```

### Database Connection Check
```bash
# MongoDB
mongosh --eval "db.adminCommand('ping')"

# Qdrant
curl http://localhost:6333/health
```

### Log Monitoring
```bash
# View backend logs
docker logs -f supervisor-backend

# View frontend logs
docker logs -f supervisor-frontend

# View all logs
docker-compose logs -f
```

## Performance Tuning

### MongoDB Optimization
```javascript
// Create indexes
db.conversations.createIndex({ "startTime": -1 });
db.conversations.createIndex({ "status": 1, "alertLevel": 1 });
db.agents.createIndex({ "id": 1 });
db.responseTemplate.createIndex({ "category": 1 });

// Analyze query performance
db.conversations.find({ status: 'active' }).explain("executionStats")
```

### Frontend Optimization
```bash
# Build production bundle
npm run build

# Analyze bundle size
npm install --save-dev webpack-bundle-analyzer

# Check bundle
npm run build
```

### Network Optimization
```javascript
// Enable gzip compression
app.use(compression());

// Cache static assets
app.use(express.static('public', {
  maxAge: '1d'
}));
```

## Troubleshooting Deployment

### Services Not Starting
```bash
# Check Docker logs
docker-compose logs backend
docker-compose logs frontend

# Restart services
docker-compose restart
```

### Database Connection Issues
```bash
# Test connection
docker exec supervisor-mongodb mongosh --eval "db.adminCommand('ping')"

# Check network
docker network ls
docker inspect supervisor-challenge_default
```

### Memory/CPU Issues
```bash
# Check resource usage
docker stats

# Increase limits in docker-compose.yml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 1G
```

### WebSocket Connection Failures
```bash
# Check WebSocket endpoint
curl -i -N -H "Connection: Upgrade" \
  -H "Upgrade: websocket" \
  http://localhost:8080

# Check firewall rules
sudo ufw allow 8080
```

## Update & Rollback Procedure

### Rolling Update
```bash
# Tag new version
docker tag supervisor-backend:latest supervisor-backend:v1.1

# Push to registry
docker push supervisor-backend:v1.1

# Update docker-compose.yml
# Change image tag and restart
docker-compose up -d
```

### Rollback
```bash
# Revert to previous version
docker-compose down
git checkout docker-compose.yml
docker-compose up -d
```

## CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Build Docker images
      run: |
        docker build -f docker/Dockerfile.backend -t supervisor-backend:${{ github.sha }} .
        docker build -f docker/Dockerfile.frontend -t supervisor-frontend:${{ github.sha }} .
    
    - name: Push to registry
      run: |
        echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
        docker push supervisor-backend:${{ github.sha }}
        docker push supervisor-frontend:${{ github.sha }}
    
    - name: Deploy to AWS
      run: |
        aws ecs update-service \
          --cluster supervisor-cluster \
          --service supervisor-backend-service \
          --force-new-deployment
```

---

**Last Updated**: January 17, 2026
