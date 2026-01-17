# Quick Reference Guide

## 🚀 Quick Start

### Start the Application (Docker)
```bash
docker-compose up -d
# Wait 30-60 seconds for services to start
# Frontend: http://localhost:3000
# API: http://localhost:8080
```

### Stop the Application
```bash
docker-compose down
```

## 📖 Documentation Index

| Document | Purpose | Read Time |
|----------|---------|-----------|
| [IMPLEMENTATION_README.md](IMPLEMENTATION_README.md) | Complete setup and feature guide | 15 min |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System design and patterns | 20 min |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Deployment strategies | 15 min |
| [CHALLENGES.md](CHALLENGES.md) | Problem solutions | 20 min |
| [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) | Project completion overview | 10 min |

## 🎯 Feature Quick Links

### Dashboard
- **URL**: http://localhost:3000/
- **Purpose**: Monitor conversations and view metrics
- **Key Features**: Filtering, agent performance, real-time updates

### Conversation Detail
- **URL**: http://localhost:3000/conversation/:id
- **Purpose**: View conversation details and intervene
- **Key Actions**: Intervene, send messages, release control, apply templates

### Agent Configuration
- **URL**: http://localhost:3000/agent-config
- **Purpose**: Configure AI agent parameters
- **Key Settings**: Temperature, max tokens, capabilities, thresholds

### Template Management
- **URL**: http://localhost:3000/templates
- **Purpose**: Create and manage response templates
- **Key Actions**: Create, edit, delete, organize templates

### Analysis
- **URL**: http://localhost:3000/analysis
- **Purpose**: View analytics and reports
- **Key Insights**: Trends, issues, performance reports

## 🔧 Common Commands

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Access Database
```bash
# MongoDB shell
docker-compose exec mongodb mongosh

# List databases
show dbs

# Use database
use zangoh

# View collections
show collections

# Query conversations
db.conversations.find().pretty()
```

### Seed Test Data
```bash
docker-compose exec backend npm run seed
```

### Run Tests
```bash
# Backend tests
docker-compose exec backend npm test

# Frontend tests
docker-compose exec frontend npm test

# Full test suite
node testing/test-runner.js
```

## 📊 API Quick Reference

### Conversations
```bash
# List conversations
curl http://localhost:8080/api/conversations?status=active&limit=10

# Get conversation details
curl http://localhost:8080/api/conversations/conv-123

# Add message
curl -X POST http://localhost:8080/api/conversations/conv-123/messages \
  -H "Content-Type: application/json" \
  -d '{"sender":"supervisor","text":"Hello"}'
```

### Agents
```bash
# List agents
curl http://localhost:8080/api/agents

# Get agent details
curl http://localhost:8080/api/agents/agent-1

# Update agent config
curl -X PATCH http://localhost:8080/api/agents/agent-1/config \
  -H "Content-Type: application/json" \
  -d '{"parameters":{"temperature":0.5}}'
```

### Templates
```bash
# List templates
curl http://localhost:8080/api/templates

# Create template
curl -X POST http://localhost:8080/api/templates \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Order Confirmation",
    "category":"Orders",
    "content":"Hi {{name}}, order confirmed!"
  }'

# Update template
curl -X PATCH http://localhost:8080/api/templates/template-1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Order Confirmation"}'

# Delete template
curl -X DELETE http://localhost:8080/api/templates/template-1
```

### Intervention
```bash
# Start intervention
curl -X POST http://localhost:8080/api/intervene \
  -H "Content-Type: application/json" \
  -d '{
    "conversationId":"conv-123",
    "supervisorId":"supervisor-1",
    "notes":"Customer frustrated"
  }'

# Release control
curl -X POST http://localhost:8080/api/intervene/release \
  -H "Content-Type: application/json" \
  -d '{
    "conversationId":"conv-123",
    "supervisorNotes":"Issue resolved"
  }'
```

## 🔍 Troubleshooting Quick Fixes

| Problem | Solution |
|---------|----------|
| Can't access frontend | Check port 3000, try `docker ps` |
| API not responding | Check backend container: `docker logs supervisor-backend` |
| Database connection error | Verify MongoDB: `docker-compose exec mongodb mongosh` |
| WebSocket not working | Check firewall, verify WebSocket URL in frontend config |
| Intervention fails | Ensure conversation status is 'active' |
| Template creation fails | Check all required fields (name, category, content) |

## 🎓 Key Concepts

### Conversation Statuses
- **active**: Conversation in progress with AI
- **escalated**: Under supervisor intervention
- **resolved**: Conversation completed
- **waiting**: Awaiting response

### Alert Levels
- **high**: Requires immediate attention
- **medium**: Monitor for issues
- **low**: Normal operation

### Message Senders
- **customer**: End user message
- **agent**: AI-generated response
- **supervisor**: Supervisor intervention message

### Template Variables
Format: `{{variable_name}}`
Example: `Hi {{customer_name}}, order #{{order_id}} confirmed!`

## 💾 File Locations

### Configuration Files
- Backend config: `backend-starter/.env`
- Frontend config: `frontend-starter/.env`
- Docker config: `docker-compose.yml`
- API docs: `backend-starter/swagger.json`

### Source Code
- Backend routes: `backend-starter/routes/`
- Frontend pages: `frontend-starter/src/pages/`
- Components: `frontend-starter/src/components/`
- API client: `frontend-starter/src/api/index.js`
- Context: `frontend-starter/src/context/`

### Data
- Sample data: `data-samples/`
- MongoDB init: `data-samples/mongo-init/init.js`

## 📱 Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Send message (in conversation) |
| `Escape` | Close modal |
| `Ctrl+K` | Open command palette (if implemented) |

## 🌐 Environment Variables

### Backend (.env)
```
PORT=8080
MONGODB_URI=mongodb://localhost:27017/zangoh
QDRANT_URL=http://localhost:6333
NODE_ENV=development
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:8080
REACT_APP_WS_URL=ws://localhost:8080
```

## 📞 Getting Help

1. **Check Documentation**
   - IMPLEMENTATION_README.md for setup
   - ARCHITECTURE.md for design
   - CHALLENGES.md for solutions

2. **View Logs**
   - Browser console (F12)
   - Terminal logs (docker-compose logs)
   - Backend logs (/api/logs)

3. **Test APIs**
   - Swagger UI: http://localhost:8080/api-docs
   - Postman collection (can be imported)
   - cURL commands (examples above)

4. **Check Database**
   - Direct MongoDB queries
   - Database visualization tools
   - Admin queries

## 🔐 Security Reminders

- Don't commit `.env` files
- Use strong JWT secrets in production
- Enable HTTPS in production
- Validate all user inputs
- Use rate limiting
- Enable CORS properly
- Keep dependencies updated

## 📈 Performance Tips

- Use Docker for consistent environment
- Enable Redis caching for analytics
- Use CDN for static assets
- Monitor with tools like DataDog
- Set up proper database indexes
- Use pagination for large datasets
- Implement request debouncing

## 🚀 Deployment Checklist

Before deploying to production:
- [ ] Review DEPLOYMENT.md
- [ ] Set up SSL/TLS certificates
- [ ] Configure authentication
- [ ] Set up monitoring
- [ ] Test disaster recovery
- [ ] Configure backups
- [ ] Review security settings
- [ ] Load test the system
- [ ] Prepare rollback plan
- [ ] Document procedures

## 📞 Support Resources

- **Documentation**: See /docs folder
- **Code Examples**: Check ARCHITECTURE.md
- **API Reference**: http://localhost:8080/api-docs
- **Troubleshooting**: DEPLOYMENT.md Troubleshooting section

---

**Last Updated**: January 17, 2026
**Version**: 1.0.0
**Status**: Production Ready
