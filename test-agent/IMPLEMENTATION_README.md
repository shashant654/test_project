# AI Agent Supervisor Workstation

A comprehensive workstation interface for human supervisors to monitor, intervene, and improve AI customer service agents in real-time.

## 📋 Overview

Zangoh's AI Agent Supervisor Workstation provides supervisors with complete visibility and control over AI customer service interactions. The platform enables real-time conversation monitoring, supervisor intervention, agent configuration, and comprehensive analytics to continuously improve service quality.

### Key Features

1. **Agent Monitoring Dashboard**
   - Real-time view of all active conversations
   - Key metrics display (resolution rate, response time, customer satisfaction)
   - Alert system for problematic conversations
   - Filtering and sorting options
   - Agent performance overview

2. **Intervention Interface**
   - Full conversation history viewing
   - "Take over" functionality to assume control from AI
   - Option to return control to AI with supervisor notes
   - Ability to send messages as supervisor
   - Quick response templates for common scenarios

3. **Agent Configuration**
   - Adjust AI parameters (temperature, max tokens, top-p)
   - Enable/disable specific capabilities
   - Configure escalation thresholds
   - Knowledge base access management
   - Save configuration presets

4. **Response Template Management**
   - Create and organize reusable response templates
   - Category-based organization
   - Dynamic variable support (e.g., {{customer_name}})
   - Share templates with other supervisors
   - Quick template application during conversations

5. **Analysis & Reporting**
   - Conversation trend analysis
   - Common issues identification
   - Agent performance comparison
   - Advanced conversation search and filtering

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** for data persistence
- **WebSocket** for real-time updates
- **Qdrant Vector Database** for knowledge retrieval
- **Axios** for HTTP requests

### Frontend
- **React 18** with Hooks
- **Chakra UI** for component library
- **React Router v6** for navigation
- **Recharts** for data visualization
- **Axios** for API calls

## 📁 Project Structure

```
supervisor-workstation/
├── backend-starter/
│   ├── models/
│   │   ├── agent.js               # Agent configuration model
│   │   ├── conversation.js        # Conversation data model
│   │   ├── knowledgeBase.js       # Knowledge base model
│   │   └── responseTemplate.js    # Response template model
│   ├── routes/
│   │   ├── agents.js              # Agent configuration routes
│   │   ├── conversations.js       # Conversation routes
│   │   ├── intervene.js           # Intervention routes
│   │   ├── analytics.js           # Analytics routes
│   │   ├── knowledgeBase.js       # Knowledge base routes
│   │   └── templates.js           # Response template routes
│   ├── middleware/
│   │   ├── errorHandler.js        # Error handling middleware
│   │   └── requestLogger.js       # Request logging middleware
│   ├── websocket/
│   │   └── socketHandler.js       # WebSocket connection handling
│   ├── utils/
│   │   ├── helpers.js             # Utility functions
│   │   └── seed.js                # Database seeding script
│   ├── server.js                  # Main server entry point
│   └── package.json               # Backend dependencies
│
├── frontend-starter/
│   ├── src/
│   │   ├── api/
│   │   │   └── index.js           # API client functions
│   │   ├── components/
│   │   │   ├── Layout.js          # Main layout wrapper
│   │   │   ├── Sidebar.js         # Navigation sidebar
│   │   │   ├── Header.js          # Top header bar
│   │   │   ├── ConversationList.js# Conversation list display
│   │   │   └── MetricsCard.js     # Metrics card component
│   │   ├── context/
│   │   │   ├── AppDataContext.js  # Global app state
│   │   │   └── WebSocketContext.js# WebSocket context
│   │   ├── pages/
│   │   │   ├── Dashboard.js       # Main dashboard
│   │   │   ├── ConversationView.js# Conversation detail & intervention
│   │   │   ├── AgentConfig.js     # Agent configuration
│   │   │   ├── Analysis.js        # Analytics and reporting
│   │   │   └── TemplateManagement.js # Template CRUD
│   │   ├── app.js                 # Main App component
│   │   ├── index.js               # React entry point
│   │   └── theme.js               # Chakra UI theme config
│   └── package.json               # Frontend dependencies
│
├── docker-compose.yml             # Docker services configuration
├── docker/
│   ├── Dockerfile.backend         # Backend Docker image
│   └── Dockerfile.frontend        # Frontend Docker image
├── data-samples/
│   ├── mongo-init/
│   │   └── init.js                # MongoDB initialization script
│   └── conversations.js           # Sample conversation data
├── testing/
│   └── test-runner.js             # Automated test suite
└── README.md                      # This file
```

## 🚀 Getting Started

### Prerequisites

- Docker and Docker Compose
- Node.js v16 or later
- npm or yarn
- Modern web browser (Chrome, Firefox, or Edge)

### Installation & Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/zangoh/supervisor-challenge.git
   cd supervisor-challenge
   ```

2. **Start Docker Services**
   ```bash
   docker-compose up -d
   ```

   This will start:
   - MongoDB database
   - Qdrant vector database
   - Backend API server (port 8080)
   - Frontend development server (port 3000)
   - Mock LLM API

3. **Verify Services**
   ```bash
   docker ps
   ```

   You should see containers for backend, frontend, mongodb, qdrant, and simulator.

4. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080
   - API Documentation: http://localhost:8080/api-docs

5. **Initialize Test Data (Optional)**
   ```bash
   docker-compose exec backend npm run seed
   ```

## 📚 API Endpoints

### Conversations
- `GET /api/conversations` - List conversations with pagination
- `GET /api/conversations/:id` - Get conversation details
- `POST /api/conversations/:id/messages` - Add message to conversation
- `PATCH /api/conversations/:id/status` - Update conversation status

### Agents
- `GET /api/agents` - List all agents
- `GET /api/agents/:id` - Get agent details
- `PATCH /api/agents/:id/config` - Update agent configuration
- `GET /api/agents/:id/metrics` - Get agent metrics

### Intervention
- `POST /api/intervene` - Start intervention
- `POST /api/intervene/release` - Release control to agent

### Response Templates
- `GET /api/templates` - List all templates
- `GET /api/templates/:id` - Get template details
- `POST /api/templates` - Create new template
- `PATCH /api/templates/:id` - Update template
- `DELETE /api/templates/:id` - Delete template

### Knowledge Base
- `GET /api/knowledge-base` - List knowledge bases
- `POST /api/knowledge-base/search` - Search knowledge base

### Analytics
- `GET /api/analytics` - Get analytics data
- `GET /api/analytics/trends` - Get trend data
- `GET /api/analytics/issues` - Get common issues

## 🏗️ Architecture Overview

### Data Flow

```
┌─────────────────┐
│   Supervisor    │
│    Browser      │
└────────┬────────┘
         │
         │ HTTP/WebSocket
         │
    ┌────▼─────────────────────────────┐
    │   Frontend (React + Chakra UI)   │
    │  - Dashboard                      │
    │  - Conversations View             │
    │  - Agent Configuration            │
    │  - Template Management            │
    │  - Analytics                      │
    └────┬────────────────┬─────────────┘
         │                │
         │ REST API       │ WebSocket
         │                │
    ┌────▼────────────────▼─────────────┐
    │   Backend (Node.js + Express)     │
    │  - API Routes                      │
    │  - WebSocket Handler               │
    │  - Business Logic                  │
    │  - Error Handling                  │
    └────┬──────────────┬────────────────┘
         │              │
    ┌────▼──┐      ┌────▼─────────┐
    │MongoDB │      │ Qdrant VectorDB │
    │        │      │ (Knowledge Base) │
    └────────┘      └──────────────┘
```

### State Management

The application uses React Context API for global state management:

- **AppDataContext**: Manages conversations, agents, knowledge bases, and templates
- **WebSocketContext**: Manages real-time WebSocket connections

### Real-time Updates

WebSocket connections enable:
- Live conversation updates
- Agent status changes
- Metric updates
- Notification delivery

## 🔑 Key Features Implementation

### 1. Conversation Monitoring
- Fetches conversations from API
- Displays in paginated list
- Real-time updates via WebSocket
- Color-coded alert levels
- Agent and customer information

### 2. Supervisor Intervention
- Modal-based intervention workflow
- Takes over conversation from AI
- Send messages as supervisor
- Release control with notes
- Full message history visibility

### 3. Template Management
- CRUD operations for templates
- Variable substitution support
- Category-based organization
- Sharing across supervisors
- Quick-apply during conversations

### 4. Agent Configuration
- Parameter adjustment (temperature, max tokens)
- Capability toggles
- Knowledge base access control
- Escalation threshold configuration
- Configuration persistence

### 5. Analytics & Reporting
- Conversation metrics visualization
- Agent performance comparison
- Common issue identification
- Trend analysis
- Advanced filtering

## 🧪 Testing

### Automated Tests
```bash
# Run test suite
npm run test

# From project root, run after docker-compose up
node testing/test-runner.js
```

### Manual Testing Workflow

1. **Monitor Dashboard**
   - Verify conversations load
   - Check metrics calculations
   - Test filtering options

2. **View Conversation**
   - Click on a conversation
   - Verify full history loads
   - Check metrics display

3. **Intervene**
   - Click "Intervene" button
   - Enter intervention notes
   - Verify status changes to "escalated"
   - Send test messages

4. **Release Control**
   - Click "Release Control"
   - Enter release notes
   - Verify status returns to "active"

5. **Manage Templates**
   - Navigate to Templates page
   - Create new template with variables
   - Edit existing template
   - Delete template
   - Apply template to conversation

6. **Configure Agent**
   - Navigate to Agent Config
   - Adjust parameters
   - Toggle capabilities
   - Save configuration

## 🔐 Authentication & Security

**Note**: This starter implementation uses mock authentication. In production:
- Implement proper JWT authentication
- Use secure session management
- Validate all API requests
- Implement role-based access control (RBAC)
- Use HTTPS for all communications
- Implement rate limiting

## 🌍 Environment Variables

### Backend (.env)
```
PORT=8080
MONGODB_URI=mongodb://localhost:27017/zangoh
QDRANT_URL=http://localhost:6333
MOCK_LLM_API_URL=http://localhost:3001
NODE_ENV=development
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:8080
REACT_APP_WS_URL=ws://localhost:8080
```

## 📊 Database Schema

### Conversation Model
```javascript
{
  id: String,
  customer: { id, name },
  agent: { id, name },
  status: String, // active, waiting, resolved, escalated
  alertLevel: String, // low, medium, high
  messages: Array,
  metrics: {
    sentiment: Number,
    responseTime: Number,
    resolutionRate: Number
  },
  humanIntervention: {
    occurred: Boolean,
    supervisorId: String,
    timestamp: Date,
    notes: String,
    releaseTimestamp: Date,
    releaseNotes: String
  }
}
```

### Agent Model
```javascript
{
  id: String,
  name: String,
  model: String,
  parameters: {
    temperature: Number,
    max_tokens: Number,
    top_p: Number
  },
  capabilities: Array,
  knowledgeBases: Array,
  escalationThresholds: Object
}
```

### ResponseTemplate Model
```javascript
{
  id: String,
  name: String,
  category: String,
  content: String,
  variables: Array, // { name, description }
  createdBy: String,
  isShared: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
```bash
# Check MongoDB container
docker logs <mongodb-container-id>

# Restart MongoDB
docker-compose restart mongodb
```

### Frontend Not Loading
```bash
# Clear node modules and reinstall
cd frontend-starter
rm -rf node_modules
npm install
npm start
```

### API Not Responding
```bash
# Check backend container logs
docker logs <backend-container-id>

# Verify service is running
curl http://localhost:8080/health
```

### WebSocket Connection Failed
- Check firewall settings
- Verify WebSocket URL in frontend config
- Check browser console for errors

## 📝 Challenges Faced & Solutions

### Challenge 1: Real-time Updates
**Problem**: Keeping conversation data synchronized across multiple supervisors
**Solution**: Implemented WebSocket connections for real-time data synchronization with fallback to polling

### Challenge 2: State Management
**Problem**: Complex app state with multiple data sources
**Solution**: Used React Context API combined with local state for optimal performance

### Challenge 3: Template Variable Substitution
**Problem**: Supporting dynamic variables in templates while maintaining readability
**Solution**: Implemented {{variable}} syntax with variable metadata for better UX

### Challenge 4: Intervention Workflow
**Problem**: Seamless handoff between AI and supervisor
**Solution**: Implemented conversation status management with intervention tracking

## 🚀 Future Enhancements

1. **Machine Learning Integration**
   - Automatic issue detection
   - Intervention recommendation system
   - Performance prediction

2. **Advanced Analytics**
   - Predictive analytics
   - Customer sentiment analysis
   - Conversation quality scoring

3. **Multi-language Support**
   - Internationalization (i18n)
   - Auto-translation capabilities

4. **Mobile App**
   - React Native implementation
   - Native push notifications

5. **Enhanced Security**
   - Multi-factor authentication
   - End-to-end encryption
   - Audit logging

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 Support

For support, email support@zangoh.com or open an issue on GitHub.

## 👥 Team

Built by the Zangoh Team

---

**Last Updated**: January 17, 2026
