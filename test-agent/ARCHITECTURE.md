# Architecture & Implementation Guide

## System Architecture

The AI Agent Supervisor Workstation is built using a modern, scalable architecture with clear separation of concerns.

### High-Level Architecture Diagram

```
┌───────────────────────────────────────────────────────────────┐
│                        Client Layer                           │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │           React Frontend Application                   │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │ │
│  │  │   Dashboard  │  │ Conversations│  │ Templates    │ │ │
│  │  │              │  │ Management   │  │ Management   │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │ │
│  │                                                         │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │ │
│  │  │ Agent Config │  │  Analytics   │  │ Intervention │ │ │
│  │  │              │  │              │  │ Interface    │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │ │
│  │                                                         │ │
│  │  Global State (Context API)                           │ │
│  │  - AppDataContext                                      │ │
│  │  - WebSocketContext                                    │ │
│  └─────────────────────────────────────────────────────────┘ │
└───────────────┬───────────────────────────────────────────────┘
                │
                │ HTTP/WebSocket
                │
┌───────────────▼───────────────────────────────────────────────┐
│                      API Layer                                │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │           Express.js REST API Server                   │ │
│  │                                                         │ │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐       │ │
│  │  │Conversation│  │   Agent    │  │ Template   │       │ │
│  │  │  Routes    │  │   Routes   │  │   Routes   │       │ │
│  │  └────────────┘  └────────────┘  └────────────┘       │ │
│  │                                                         │ │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐       │ │
│  │  │Intervene   │  │Analytics   │  │KnowledgeBase       │ │
│  │  │Routes      │  │Routes      │  │Routes              │ │
│  │  └────────────┘  └────────────┘  └────────────┘       │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │           WebSocket Handler                            │ │
│  │  - Real-time updates                                   │ │
│  │  - Live conversation streaming                         │ │
│  │  - Metric broadcasting                                 │ │
│  └─────────────────────────────────────────────────────────┘ │
└───────────────┬───────────────────────────────────────────────┘
                │
                │ Database Operations
                │
        ┌───────┴─────────┬──────────────────┐
        │                 │                  │
┌───────▼────────┐ ┌──────▼────────┐ ┌─────▼──────────┐
│    MongoDB     │ │  Qdrant VectorDB│ │  Redis Cache   │
│                │ │                │ │  (Optional)    │
│ - Conversations│ │ - Embeddings   │ │                │
│ - Agents       │ │ - Knowledge    │ │ - Sessions     │
│ - Templates    │ │   Articles     │ │ - Temp Data    │
│ - User Data    │ │ - Vectors      │ │                │
└────────────────┘ └────────────────┘ └────────────────┘
```

## Component Architecture

### Frontend Components

```
App.js
├── WebSocketProvider
│   └── AppDataProvider
│       └── Layout
│           ├── Sidebar
│           ├── Header
│           └── Routes
│               ├── Dashboard
│               │   ├── MetricsCard (x4)
│               │   ├── ConversationList
│               │   └── AgentPerformancePanel
│               ├── ConversationView
│               │   ├── ChatWindow
│               │   ├── MessageInput
│               │   ├── CustomerSidebar
│               │   ├── InterveneModal
│               │   └── ReleaseModal
│               ├── AgentConfig
│               │   ├── AgentSelector
│               │   ├── ParameterSliders
│               │   ├── CapabilityToggle
│               │   ├── KBAccessControl
│               │   └── EscalationConfig
│               ├── Analysis
│               │   ├── ReportList
│               │   ├── TrendChart
│               │   ├── IssuesList
│               │   └── SearchPanel
│               └── TemplateManagement
│                   ├── TemplateList
│                   ├── TemplateModal
│                   └── VariableManager
```

### Backend Routes

```
/api
├── /conversations
│   ├── GET     - List conversations (paginated)
│   ├── GET /:id - Get conversation details
│   ├── POST /:id/messages - Add message
│   └── PATCH /:id/status - Update status
├── /agents
│   ├── GET     - List all agents
│   ├── GET /:id - Get agent details
│   ├── PATCH /:id/config - Update configuration
│   └── GET /:id/metrics - Get metrics
├── /intervene
│   ├── POST    - Start intervention
│   └── POST /release - Release control
├── /templates
│   ├── GET     - List templates
│   ├── GET /:id - Get template details
│   ├── POST    - Create template
│   ├── PATCH /:id - Update template
│   └── DELETE /:id - Delete template
├── /knowledge-base
│   ├── GET     - List knowledge bases
│   └── POST /search - Search knowledge base
├── /analytics
│   ├── GET     - Get analytics data
│   ├── GET /trends - Get trend data
│   └── GET /issues - Get common issues
└── /health - Health check
```

## Data Flow Patterns

### 1. Conversation Monitoring Flow

```
User Opens Dashboard
    │
    ▼
AppDataProvider.useEffect() triggered
    │
    ▼
getConversations() API call
    │
    ▼
Backend fetches from MongoDB
    │
    ▼
Returns paginated conversation list
    │
    ▼
Update React state
    │
    ▼
Dashboard renders ConversationList
    │
    ▼
WebSocket listener for conversation_update
    │
    ▼
Real-time updates received
    │
    ▼
Update conversations state
    │
    ▼
Component re-renders with new data
```

### 2. Intervention Flow

```
Supervisor clicks Intervene
    │
    ▼
Open InterveneModal
    │
    ▼
Supervisor enters notes
    │
    ▼
Submit intervention
    │
    ▼
API POST /api/intervene
    │
    ▼
Backend updates conversation status to 'escalated'
    │
    ▼
Backend broadcasts update via WebSocket
    │
    ▼
Frontend receives update
    │
    ▼
Update conversation state
    │
    ▼
Set isSupervisorMode = true
    │
    ▼
Enable message input for supervisor
    │
    ▼
Supervisor can now send messages
    │
    ▼
Messages added to conversation
    │
    ▼
Broadcast to all connected clients
```

### 3. Template Application Flow

```
Supervisor views conversation
    │
    ▼
Templates loaded in sidebar
    │
    ▼
Supervisor clicks template
    │
    ▼
applyTemplate() function called
    │
    ▼
Template content inserted to message input
    │
    ▼
Variables highlighted for editing
    │
    ▼
Supervisor edits variables
    │
    ▼
Supervisor sends message
    │
    ▼
Message broadcast to conversation
```

## State Management Pattern

### AppDataContext Structure

```javascript
{
  // Data State
  conversations: Conversation[],
  agents: Agent[],
  knowledgeBases: KnowledgeBase[],
  templates: ResponseTemplate[],
  
  // Loading State
  loading: {
    conversations: boolean,
    agents: boolean,
    knowledgeBases: boolean,
    templates: boolean
  },
  
  // Error State
  error: {
    conversations: string|null,
    agents: string|null,
    knowledgeBases: string|null,
    templates: string|null
  },
  
  // Action Methods
  updateConversation: (id, data) => void,
  updateAgent: (id, data) => void,
  addTemplate: (template) => void,
  updateTemplates: (templates) => void,
  removeTemplate: (id) => void,
  interveneInConversation: (id, supervisorId, notes) => void,
  releaseIntervention: (id, notes) => void
}
```

## WebSocket Event Types

```javascript
// Server → Client Events
{
  type: 'conversations_update',
  data: Conversation[]
}

{
  type: 'new_conversation',
  data: Conversation
}

{
  type: 'message_update',
  conversationId: string,
  message: Message
}

{
  type: 'metrics_update',
  conversationId: string,
  metrics: Metrics
}

{
  type: 'agent_update',
  agentId: string,
  data: AgentUpdate
}

{
  type: 'intervention_started',
  conversationId: string,
  supervisorId: string
}

{
  type: 'intervention_released',
  conversationId: string
}
```

## Error Handling Strategy

### Frontend Error Handling

```javascript
try {
  // API call
  const data = await getConversations();
  setConversations(data);
} catch (error) {
  // Log error
  console.error('Error:', error);
  
  // Update error state
  setError(prev => ({
    ...prev,
    conversations: error.message
  }));
  
  // Show user notification
  toast({
    title: 'Error',
    description: error.message,
    status: 'error'
  });
}
```

### Backend Error Handling

```javascript
router.get('/', async (req, res, next) => {
  try {
    // Process request
    const data = await Model.find();
    res.json(data);
  } catch (error) {
    // Pass to error middleware
    next(error);
  }
});

// Error middleware
app.use((err, req, res, next) => {
  console.error(err);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  
  res.status(statusCode).json({
    error: {
      status: statusCode,
      message
    }
  });
});
```

## Performance Optimization

### Frontend Optimizations
- React.memo for expensive components
- useCallback for event handlers
- Lazy loading routes with React.lazy
- Virtual scrolling for long lists
- Debounced search inputs
- WebSocket for real-time instead of polling

### Backend Optimizations
- Database indexing on frequently queried fields
- Query pagination to limit data transfer
- Response compression (gzip)
- Caching with Redis for analytics data
- Connection pooling for MongoDB
- Load balancing for scaling

## Security Considerations

### Authentication & Authorization
```javascript
// Middleware to verify token
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization'];
  
  // Verify token
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Apply to routes
app.use('/api', authenticateToken);
```

### Input Validation
```javascript
// Validate request body
const validateTemplate = (req, res, next) => {
  const { name, category, content } = req.body;
  
  if (!name || !category || !content) {
    return res.status(400).json({
      error: 'Missing required fields'
    });
  }
  
  if (name.length > 255) {
    return res.status(400).json({
      error: 'Name too long'
    });
  }
  
  next();
};
```

### Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

## Testing Strategy

### Unit Tests
- Test individual components in isolation
- Mock API responses
- Test state management logic
- Test utility functions

### Integration Tests
- Test component interactions
- Test API integration
- Test WebSocket functionality
- Test complete workflows

### E2E Tests
- Test full user journeys
- Monitor performance
- Test error scenarios
- Validate UI/UX

## Deployment Considerations

### Docker Containerization
```dockerfile
# Frontend Dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]

# Backend Dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 8080
CMD ["npm", "start"]
```

### Environment-Specific Configuration
- Development: Local MongoDB, verbose logging
- Staging: Test MongoDB, full error details
- Production: Managed MongoDB, minimal logging, error aggregation

### Scaling Strategy
- Horizontal scaling with load balancer
- Database read replicas
- CDN for static assets
- Redis caching layer
- Message queue for async operations

## Monitoring & Logging

### Application Monitoring
- Error tracking (Sentry, LogRocket)
- Performance monitoring (New Relic, DataDog)
- User analytics (Mixpanel, Amplitude)
- Uptime monitoring (UptimeRobot)

### Logging Strategy
```javascript
// Structured logging
logger.info('Conversation updated', {
  conversationId: id,
  userId: req.user.id,
  status: newStatus,
  timestamp: new Date()
});

logger.error('API call failed', {
  endpoint: '/api/conversations',
  error: error.message,
  statusCode: 500
});
```

## Maintenance & Updates

### Dependency Management
- Regular npm audit
- Automated security updates
- Semantic versioning compliance
- Testing before updating

### Database Migrations
- Version control for schema changes
- Backward compatibility checks
- Rollback procedures
- Documentation of changes

---

**Last Updated**: January 17, 2026
