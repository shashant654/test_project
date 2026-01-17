// // src/context/AppDataContext.js
// import React, { createContext, useContext, useEffect, useState } from 'react';
// import { getConversations, getAgents, getKnowledgeBases } from '../api';
// import { useWebSocket } from './WebSocketContext';

// const AppDataContext = createContext(null);

// export const useAppData = () => useContext(AppDataContext);

// export const AppDataProvider = ({ children }) => {
//   const [conversations, setConversations] = useState([]);
//   const [agents, setAgents] = useState([]);
//   const [knowledgeBases, setKnowledgeBases] = useState([]);
//   const [loading, setLoading] = useState({
//     conversations: true,
//     agents: true,
//     knowledgeBases: true,
//   });
//   const [error, setError] = useState({
//     conversations: null,
//     agents: null,
//     knowledgeBases: null,
//   });
  
//   const { lastMessage } = useWebSocket();
  
//   // Load initial data
//   useEffect(() => {
//     const loadData = async () => {
//       try {
//         const conversationsData = await getConversations();
//         setConversations(conversationsData.data || []);
//         setLoading(prev => ({ ...prev, conversations: false }));
//       } catch (err) {
//         console.error('Error loading conversations:', err);
//         setError(prev => ({ ...prev, conversations: err.message }));
//         setLoading(prev => ({ ...prev, conversations: false }));
//       }
      
//       try {
//         const agentsData = await getAgents();
//         setAgents(agentsData || []);
//         setLoading(prev => ({ ...prev, agents: false }));
//       } catch (err) {
//         console.error('Error loading agents:', err);
//         setError(prev => ({ ...prev, agents: err.message }));
//         setLoading(prev => ({ ...prev, agents: false }));
//       }
      
//       try {
//         const knowledgeBasesData = await getKnowledgeBases();
//         setKnowledgeBases(knowledgeBasesData || []);
//         setLoading(prev => ({ ...prev, knowledgeBases: false }));
//       } catch (err) {
//         console.error('Error loading knowledge bases:', err);
//         setError(prev => ({ ...prev, knowledgeBases: err.message }));
//         setLoading(prev => ({ ...prev, knowledgeBases: false }));
//       }
//     };
    
//     loadData();
//   }, []);
  
//   // Handle WebSocket updates
//   useEffect(() => {
//     if (!lastMessage) return;
    
//     try {
//       switch (lastMessage.type) {
//         case 'conversations_update':
//           setConversations(lastMessage.data);
//           break;
          
//         case 'new_conversation':
//           setConversations(prev => [...prev, lastMessage.data]);
//           break;
          
//         case 'message_update':
//           setConversations(prev => 
//             prev.map(conv => {
//               if (conv.id === lastMessage.conversationId) {
//                 // In a real app, you'd need to handle this more carefully
//                 // Here we're just marking that there's a new message
//                 return {
//                   ...conv,
//                   hasNewMessage: true,
//                   lastMessage: lastMessage.message
//                 };
//               }
//               return conv;
//             })
//           );
//           break;
          
//         case 'metrics_update':
//           setConversations(prev => 
//             prev.map(conv => {
//               if (conv.id === lastMessage.conversationId) {
//                 return {
//                   ...conv,
//                   metrics: {
//                     ...conv.metrics,
//                     ...lastMessage.metrics
//                   }
//                 };
//               }
//               return conv;
//             })
//           );
//           break;
          
//         case 'agent_update':
//           setAgents(prev => 
//             prev.map(agent => {
//               if (agent.id === lastMessage.agentId) {
//                 return {
//                   ...agent,
//                   ...lastMessage.data
//                 };
//               }
//               return agent;
//             })
//           );
//           break;
          
//         default:
//           // Ignore other message types
//           break;
//       }
//     } catch (error) {
//       console.error('Error processing WebSocket message:', error);
//     }
//   }, [lastMessage]);
  
//   // Methods for updating data
//   const updateConversation = (id, data) => {
//     setConversations(prev => 
//       prev.map(conv => {
//         if (conv.id === id) {
//           return { ...conv, ...data };
//         }
//         return conv;
//       })
//     );
//   };
  
//   const updateAgent = (id, data) => {
//     setAgents(prev => 
//       prev.map(agent => {
//         if (agent.id === id) {
//           return { ...agent, ...data };
//         }
//         return agent;
//       })
//     );
//   };
  
//   return (
//     <AppDataContext.Provider
//       value={{
//         conversations,
//         agents,
//         knowledgeBases,
//         loading,
//         error,
//         updateConversation,
//         updateAgent,
//       }}
//     >
//       {children}
//     </AppDataContext.Provider>
//   );
// };
// src/context/AppDataContext.js

// src/context/AppDataContext.js
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getConversations, getAgents, getKnowledgeBases, getTemplates } from '../api';
import { useWebSocket } from './WebSocketContext';

const AppDataContext = createContext(null);

export const useAppData = () => {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used within AppDataProvider');
  }
  return context;
};

export const AppDataProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [agents, setAgents] = useState([]);
  const [knowledgeBases, setKnowledgeBases] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState({
    conversations: true,
    agents: true,
    knowledgeBases: true,
    templates: true,
  });
  const [error, setError] = useState({
    conversations: null,
    agents: null,
    knowledgeBases: null,
    templates: null,
  });

  const { lastMessage } = useWebSocket();

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        const conversationsData = await getConversations();
        setConversations(conversationsData.data || conversationsData || []);
        setLoading(prev => ({ ...prev, conversations: false }));
      } catch (err) {
        console.error('Error loading conversations:', err);
        setError(prev => ({ ...prev, conversations: err.message }));
        setLoading(prev => ({ ...prev, conversations: false }));
      }

      try {
        const agentsData = await getAgents();
        setAgents(agentsData || []);
        setLoading(prev => ({ ...prev, agents: false }));
      } catch (err) {
        console.error('Error loading agents:', err);
        setError(prev => ({ ...prev, agents: err.message }));
        setLoading(prev => ({ ...prev, agents: false }));
      }

      try {
        const knowledgeBasesData = await getKnowledgeBases();
        setKnowledgeBases(knowledgeBasesData || []);
        setLoading(prev => ({ ...prev, knowledgeBases: false }));
      } catch (err) {
        console.error('Error loading knowledge bases:', err);
        setError(prev => ({ ...prev, knowledgeBases: err.message }));
        setLoading(prev => ({ ...prev, knowledgeBases: false }));
      }

      try {
        const templatesData = await getTemplates();
        setTemplates(templatesData || []);
        setLoading(prev => ({ ...prev, templates: false }));
      } catch (err) {
        console.error('Error loading templates:', err);
        setError(prev => ({ ...prev, templates: err.message }));
        setLoading(prev => ({ ...prev, templates: false }));
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (!lastMessage) return;

    try {
      switch (lastMessage.type) {
        case 'conversations_update':
          setConversations(lastMessage.data);
          break;

        case 'new_conversation':
          setConversations(prev => [...prev, lastMessage.data]);
          break;

        case 'message_update':
          setConversations(prev =>
            prev.map(conv =>
              conv.id === lastMessage.conversationId
                ? {
                    ...conv,
                    messages: [...(conv.messages || []), lastMessage.message],
                  }
                : conv
            )
          );
          break;

        case 'metrics_update':
          setConversations(prev =>
            prev.map(conv =>
              conv.id === lastMessage.conversationId
                ? {
                    ...conv,
                    metrics: {
                      ...conv.metrics,
                      ...lastMessage.metrics,
                    },
                  }
                : conv
            )
          );
          break;

        case 'agent_update':
          setAgents(prev =>
            prev.map(agent =>
              agent.id === lastMessage.agentId
                ? { ...agent, ...lastMessage.data }
                : agent
            )
          );
          break;

        default:
          break;
      }
    } catch (error) {
      console.error('Error processing WebSocket message:', error);
    }
  }, [lastMessage]);

  const updateConversation = useCallback((id, data) => {
    setConversations(prev =>
      prev.map(conv => (conv.id === id || conv._id === id ? { ...conv, ...data } : conv))
    );
  }, []);

  const updateAgent = useCallback((id, data) => {
    setAgents(prev =>
      prev.map(agent => (agent.id === id || agent._id === id ? { ...agent, ...data } : agent))
    );
  }, []);

  const addTemplate = useCallback((template) => {
    setTemplates(prev => [...prev, template]);
  }, []);

  const updateTemplates = useCallback((updatedTemplates) => {
    setTemplates(updatedTemplates);
  }, []);

  const removeTemplate = useCallback((id) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
  }, []);

  const interveneInConversation = useCallback((conversationId, supervisorId, notes) => {
    updateConversation(conversationId, {
      status: 'escalated',
      humanIntervention: {
        occurred: true,
        supervisorId,
        timestamp: new Date(),
        notes
      }
    });
  }, [updateConversation]);

  const releaseIntervention = useCallback((conversationId, supervisorNotes) => {
    updateConversation(conversationId, {
      status: 'active',
      humanIntervention: {
        occurred: true,
        releaseTimestamp: new Date(),
        releaseNotes: supervisorNotes
      }
    });
  }, [updateConversation]);

  return (
    <AppDataContext.Provider
      value={{
        conversations,
        agents,
        knowledgeBases,
        templates,
        loading,
        error,
        updateConversation,
        updateAgent,
        addTemplate,
        updateTemplates,
        removeTemplate,
        interveneInConversation,
        releaseIntervention,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};
