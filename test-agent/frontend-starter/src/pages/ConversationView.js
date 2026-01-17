// src/pages/ConversationView.js
import React, { useEffect, useState } from 'react';
import {
  Box,
  Flex,
  Text,
  Button,
  VStack,
  HStack,
  Avatar,
  Divider,
  Input,
  Textarea,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Badge,
  SimpleGrid,
  Spinner,
  useToast,
  Alert,
  AlertIcon,
  AlertTitle,
  Heading,
} from '@chakra-ui/react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiSend, FiArrowLeft, FiCheck, FiX } from 'react-icons/fi';
import { useAppData } from '../context/AppDataContext';
import { interveneInConversation, releaseIntervention } from '../api';

const ConversationView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { conversations, updateConversation, templates } = useAppData();
  const { isOpen: isInterveneOpen, onOpen: onInterveneOpen, onClose: onInterveneClose } = useDisclosure();
  const { isOpen: isReleaseOpen, onOpen: onReleaseOpen, onClose: onReleaseClose } = useDisclosure();
  const [conversation, setConversation] = useState(null);
  const [isSupervisorMode, setIsSupervisorMode] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [supervisorNotes, setSupervisorNotes] = useState('');
  const [releaseNotes, setReleaseNotes] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const conv = conversations.find(conv => conv.id === id || conv._id === id);
    setConversation(conv);
    setIsSupervisorMode(conv?.status === 'escalated');
  }, [conversations, id]);

  const handleIntervene = async () => {
    setIsLoading(true);
    try {
      await interveneInConversation(
        conversation.id || conversation._id,
        'supervisor-1',
        supervisorNotes
      );
      updateConversation(conversation.id || conversation._id, {
        status: 'escalated',
        humanIntervention: {
          occurred: true,
          supervisorId: 'supervisor-1',
          timestamp: new Date(),
          notes: supervisorNotes
        }
      });
      setIsSupervisorMode(true);
      onInterveneClose();
      setSupervisorNotes('');
      toast({
        title: 'Intervention Started',
        description: 'You have taken over this conversation.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Failed to intervene:', error);
      toast({
        title: 'Error',
        description: 'Failed to intervene in conversation.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReleaseControl = async () => {
    setIsLoading(true);
    try {
      await releaseIntervention(
        conversation.id || conversation._id,
        releaseNotes
      );
      updateConversation(conversation.id || conversation._id, {
        status: 'active',
        humanIntervention: {
          ...conversation.humanIntervention,
          releaseTimestamp: new Date(),
          releaseNotes
        }
      });
      setIsSupervisorMode(false);
      onReleaseClose();
      setReleaseNotes('');
      toast({
        title: 'Control Released',
        description: 'Control has been returned to the AI agent.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Failed to release control:', error);
      toast({
        title: 'Error',
        description: 'Failed to release control.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    const message = {
      sender: 'supervisor',
      text: newMessage,
      timestamp: new Date()
    };

    updateConversation(conversation.id || conversation._id, {
      messages: [...(conversation.messages || []), message]
    });

    setNewMessage('');
    toast({
      title: 'Message Sent',
      status: 'success',
      duration: 2000,
      isClosable: true,
    });
  };

  const applyTemplate = (template) => {
    setNewMessage(template.content);
    setSelectedTemplate(template);
  };

  if (!conversation) {
    return (
      <Flex justify="center" align="center" minH="80vh">
        <VStack>
          <Spinner size="lg" />
          <Text>Loading conversation...</Text>
        </VStack>
      </Flex>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Flex p={4} bg="white" borderBottom="1px" borderColor="gray.200" justify="space-between" align="center">
        <Flex align="center" gap={4}>
          <Button leftIcon={<FiArrowLeft />} variant="ghost" onClick={() => navigate('/')}>
            Back
          </Button>
          <Box>
            <Heading size="md">{conversation.customer?.name || 'Customer'}</Heading>
            <Text fontSize="sm" color="gray.500">
              Started {new Date(conversation.startTime).toLocaleString()}
            </Text>
          </Box>
        </Flex>
        <Flex gap={2} align="center">
          <Badge colorScheme={conversation.status === 'active' ? 'green' : 'red'}>
            {conversation.status?.toUpperCase()}
          </Badge>
          <Badge colorScheme={
            conversation.alertLevel === 'high' ? 'red' :
            conversation.alertLevel === 'medium' ? 'orange' : 'gray'
          }>
            {conversation.alertLevel?.toUpperCase()} ALERT
          </Badge>
        </Flex>
      </Flex>

      {isSupervisorMode && (
        <Alert status="info" mb={4} mx={4} mt={4}>
          <AlertIcon />
          <Box>
            <AlertTitle>Supervisor Mode Active</AlertTitle>
            <Text fontSize="sm">You are currently controlling this conversation.</Text>
          </Box>
        </Alert>
      )}

      <Flex p={4} gap={4} minH="70vh">
        {/* Chat Area */}
        <Box flex="2" bg="white" borderRadius="xl" boxShadow="md" p={4} display="flex" flexDirection="column">
          <Text fontSize="xl" mb={4} fontWeight="bold">
            Conversation
          </Text>
          
          <VStack
            flex="1"
            align="start"
            spacing={3}
            overflowY="auto"
            mb={4}
            pr={2}
          >
            {conversation.messages && conversation.messages.length > 0 ? (
              conversation.messages.map((msg, index) => (
                <Box
                  key={index}
                  alignSelf={msg.sender !== 'customer' ? 'flex-end' : 'flex-start'}
                  bg={
                    msg.sender === 'agent' ? 'blue.100' :
                    msg.sender === 'supervisor' ? 'green.100' : 'gray.100'
                  }
                  p={3}
                  borderRadius="md"
                  maxWidth="75%"
                  wordBreak="break-word"
                >
                  <Text fontSize="xs" fontWeight="bold" mb={1}>
                    {msg.sender.toUpperCase()}
                  </Text>
                  <Text>{msg.text}</Text>
                  <Text fontSize="xs" color="gray.500" mt={1}>
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </Text>
                </Box>
              ))
            ) : (
              <Text color="gray.500">No messages yet</Text>
            )}
          </VStack>

          {/* Message Input Area */}
          {isSupervisorMode && (
            <>
              <Divider />
              <Box mt={4}>
                <Text fontSize="sm" fontWeight="bold" mb={2}>Send Message</Text>
                <Flex gap={2}>
                  <Textarea
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    rows={3}
                    resize="none"
                  />
                  <Button
                    colorScheme="blue"
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                    rightIcon={<FiSend />}
                    alignSelf="flex-end"
                  >
                    Send
                  </Button>
                </Flex>
              </Box>
            </>
          )}
        </Box>

        {/* Sidebar */}
        <Box flex="1" bg="white" borderRadius="xl" boxShadow="md" p={4} overflowY="auto">
          {/* Customer Info */}
          <Box mb={6}>
            <Text fontSize="lg" fontWeight="bold" mb={3}>Customer Info</Text>
            <HStack mb={3}>
              <Avatar name={conversation.customer?.name} />
              <Box flex="1">
                <Text fontWeight="bold">{conversation.customer?.name}</Text>
                <Text fontSize="sm" color="gray.600">{conversation.customer?.id}</Text>
              </Box>
            </HStack>
          </Box>

          <Divider mb={6} />

          {/* Agent Info */}
          <Box mb={6}>
            <Text fontSize="lg" fontWeight="bold" mb={3}>Agent Info</Text>
            <VStack align="start" spacing={2}>
              <Text><strong>Name:</strong> {conversation.agent?.name}</Text>
              <Text><strong>ID:</strong> {conversation.agent?.id}</Text>
            </VStack>
          </Box>

          <Divider mb={6} />

          {/* Metrics */}
          <Box mb={6}>
            <Text fontSize="lg" fontWeight="bold" mb={3}>Metrics</Text>
            <SimpleGrid columns={1} spacing={2}>
              <Box>
                <Text fontSize="sm" color="gray.500">Response Time</Text>
                <Text fontWeight="bold">{conversation.metrics?.responseTime || 'N/A'}s</Text>
              </Box>
              <Box>
                <Text fontSize="sm" color="gray.500">Sentiment</Text>
                <Text fontWeight="bold">{conversation.metrics?.sentiment ? `${Math.round(conversation.metrics.sentiment * 100)}%` : 'N/A'}</Text>
              </Box>
              <Box>
                <Text fontSize="sm" color="gray.500">Resolution Rate</Text>
                <Text fontWeight="bold">{conversation.metrics?.resolutionRate || 'N/A'}%</Text>
              </Box>
            </SimpleGrid>
          </Box>

          <Divider mb={6} />

          {/* Templates */}
          {templates.length > 0 && (
            <Box mb={6}>
              <Text fontSize="lg" fontWeight="bold" mb={3}>Quick Templates</Text>
              <VStack spacing={2} align="stretch">
                {templates.slice(0, 3).map(template => (
                  <Button
                    key={template.id}
                    size="sm"
                    variant="outline"
                    justifyContent="flex-start"
                    onClick={() => applyTemplate(template)}
                  >
                    {template.name}
                  </Button>
                ))}
              </VStack>
            </Box>
          )}

          <Divider mb={6} />

          {/* Action Buttons */}
          <VStack spacing={2} align="stretch">
            {!isSupervisorMode ? (
              <Button
                colorScheme="red"
                leftIcon={<FiCheck />}
                onClick={onInterveneOpen}
              >
                Intervene
              </Button>
            ) : (
              <Button
                colorScheme="green"
                leftIcon={<FiX />}
                onClick={onReleaseOpen}
              >
                Release Control
              </Button>
            )}
          </VStack>
        </Box>
      </Flex>

      {/* Intervene Modal */}
      <Modal isOpen={isInterveneOpen} onClose={onInterveneClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Intervene in Conversation</ModalHeader>
          <ModalBody>
            <VStack spacing={4}>
              <Box w="full">
                <Text fontWeight="bold" mb={2}>Why are you intervening?</Text>
                <Textarea
                  placeholder="Enter notes about your intervention..."
                  value={supervisorNotes}
                  onChange={(e) => setSupervisorNotes(e.target.value)}
                  rows={4}
                />
              </Box>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onInterveneClose}>
              Cancel
            </Button>
            <Button
              colorScheme="red"
              onClick={handleIntervene}
              isLoading={isLoading}
            >
              Intervene
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Release Modal */}
      <Modal isOpen={isReleaseOpen} onClose={onReleaseClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Release Control to Agent</ModalHeader>
          <ModalBody>
            <VStack spacing={4}>
              <Box w="full">
                <Text fontWeight="bold" mb={2}>Notes for the AI agent</Text>
                <Textarea
                  placeholder="Enter any notes for the AI agent..."
                  value={releaseNotes}
                  onChange={(e) => setReleaseNotes(e.target.value)}
                  rows={4}
                />
              </Box>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onReleaseClose}>
              Cancel
            </Button>
            <Button
              colorScheme="green"
              onClick={handleReleaseControl}
              isLoading={isLoading}
            >
              Release
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default ConversationView;
