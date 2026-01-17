// src/pages/TemplateManagement.js
import React, { useState } from 'react';
import {
  Box,
  Heading,
  Button,
  VStack,
  HStack,
  Text,
  Input,
  Textarea,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  IconButton,
  Badge,
  SimpleGrid,
  useToast,
  Flex,
  Spinner,
  Tag,
  TagLabel,
  TagCloseButton,
} from '@chakra-ui/react';
import { FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';
import { useAppData } from '../context/AppDataContext';
import { createTemplate, updateTemplate, deleteTemplate } from '../api';

const TemplateManagement = () => {
  const { templates, addTemplate, updateTemplates, removeTemplate } = useAppData();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [isLoading, setIsLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    content: '',
    variables: [],
    isShared: false,
  });
  const [variableInput, setVariableInput] = useState('');

  const resetForm = () => {
    setFormData({
      name: '',
      category: '',
      content: '',
      variables: [],
      isShared: false,
    });
    setVariableInput('');
    setCurrentTemplate(null);
    setIsEditMode(false);
  };

  const openCreateModal = () => {
    resetForm();
    onOpen();
  };

  const openEditModal = (template) => {
    setCurrentTemplate(template);
    setFormData({
      name: template.name,
      category: template.category,
      content: template.content,
      variables: template.variables || [],
      isShared: template.isShared,
    });
    setIsEditMode(true);
    onOpen();
  };

  const addVariable = () => {
    if (!variableInput.trim()) return;
    
    const [name, description] = variableInput.split(':');
    setFormData(prev => ({
      ...prev,
      variables: [...prev.variables, { name: name.trim(), description: description?.trim() || '' }]
    }));
    setVariableInput('');
  };

  const removeVariable = (index) => {
    setFormData(prev => ({
      ...prev,
      variables: prev.variables.filter((_, i) => i !== index)
    }));
  };

  const handleSaveTemplate = async () => {
    if (!formData.name || !formData.category || !formData.content) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setIsLoading(true);
    try {
      if (isEditMode) {
        const updated = await updateTemplate(currentTemplate.id, formData);
        updateTemplates(templates.map(t => t.id === updated.id ? updated : t));
        toast({
          title: 'Success',
          description: 'Template updated successfully',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      } else {
        const created = await createTemplate(formData);
        addTemplate(created);
        toast({
          title: 'Success',
          description: 'Template created successfully',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      }
      onClose();
      resetForm();
    } catch (error) {
      console.error('Error saving template:', error);
      toast({
        title: 'Error',
        description: 'Failed to save template',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTemplate = async (id) => {
    if (!window.confirm('Are you sure you want to delete this template?')) return;

    setIsLoading(true);
    try {
      await deleteTemplate(id);
      removeTemplate(id);
      toast({
        title: 'Success',
        description: 'Template deleted successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Error deleting template:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete template',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box p={8} maxW="1200px" mx="auto">
      <Flex justify="space-between" align="center" mb={8}>
        <Box>
          <Heading size="lg">Response Templates</Heading>
          <Text color="gray.600">Create and manage reusable response templates</Text>
        </Box>
        <Button
          leftIcon={<FiPlus />}
          colorScheme="blue"
          onClick={openCreateModal}
        >
          Create Template
        </Button>
      </Flex>

      {templates.length === 0 ? (
        <Box
          textAlign="center"
          py={12}
          bg="white"
          borderRadius="lg"
          boxShadow="sm"
        >
          <Text color="gray.500" mb={4}>No templates yet</Text>
          <Button colorScheme="blue" onClick={openCreateModal}>
            Create your first template
          </Button>
        </Box>
      ) : (
        <Box bg="white" borderRadius="lg" boxShadow="sm" overflowX="auto">
          <Table>
            <Thead bg="gray.50" borderBottom="2px solid" borderColor="gray.200">
              <Tr>
                <Th>Name</Th>
                <Th>Category</Th>
                <Th>Variables</Th>
                <Th>Shared</Th>
                <Th>Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {templates.map(template => (
                <Tr key={template.id} borderBottom="1px solid" borderColor="gray.200">
                  <Td fontWeight="bold">{template.name}</Td>
                  <Td>
                    <Badge colorScheme="blue">{template.category}</Badge>
                  </Td>
                  <Td>
                    <Text fontSize="sm">
                      {template.variables?.length || 0} variable(s)
                    </Text>
                  </Td>
                  <Td>
                    <Badge colorScheme={template.isShared ? 'green' : 'gray'}>
                      {template.isShared ? 'Shared' : 'Private'}
                    </Badge>
                  </Td>
                  <Td>
                    <HStack spacing={2}>
                      <IconButton
                        icon={<FiEdit2 />}
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditModal(template)}
                      />
                      <IconButton
                        icon={<FiTrash2 />}
                        variant="ghost"
                        size="sm"
                        colorScheme="red"
                        onClick={() => handleDeleteTemplate(template.id)}
                      />
                    </HStack>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      )}

      {/* Template Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            {isEditMode ? 'Edit Template' : 'Create New Template'}
          </ModalHeader>
          <ModalBody>
            <VStack spacing={4}>
              <Box w="full">
                <Text fontWeight="bold" mb={2}>Template Name *</Text>
                <Input
                  placeholder="e.g., Order Confirmation"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </Box>

              <Box w="full">
                <Text fontWeight="bold" mb={2}>Category *</Text>
                <Input
                  placeholder="e.g., Billing, Orders, Support"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                />
              </Box>

              <Box w="full">
                <Text fontWeight="bold" mb={2}>Content *</Text>
                <Textarea
                  placeholder="Enter your template content. Use {{variable}} for dynamic content."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={6}
                />
                <Text fontSize="xs" color="gray.500" mt={2}>
                  Example: Hello {{customer_name}}, your order #{{order_id}} is confirmed.
                </Text>
              </Box>

              <Box w="full">
                <Text fontWeight="bold" mb={2}>Variables</Text>
                <HStack>
                  <Input
                    placeholder="Variable name (optional description)"
                    value={variableInput}
                    onChange={(e) => setVariableInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addVariable()}
                  />
                  <Button colorScheme="gray" onClick={addVariable}>
                    Add
                  </Button>
                </HStack>
                {formData.variables.length > 0 && (
                  <Box mt={3} p={3} bg="gray.50" borderRadius="md">
                    {formData.variables.map((variable, index) => (
                      <Tag key={index} mb={2} mr={2} colorScheme="blue">
                        <TagLabel>
                          {{variable.name}} {variable.description && `- ${variable.description}`}
                        </TagLabel>
                        <TagCloseButton onClick={() => removeVariable(index)} />
                      </Tag>
                    ))}
                  </Box>
                )}
              </Box>

              <Box w="full" display="flex" alignItems="center">
                <input
                  type="checkbox"
                  checked={formData.isShared}
                  onChange={(e) => setFormData({ ...formData, isShared: e.target.checked })}
                  style={{ marginRight: '8px' }}
                />
                <Text>Share with other supervisors</Text>
              </Box>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleSaveTemplate}
              isLoading={isLoading}
            >
              {isEditMode ? 'Update' : 'Create'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default TemplateManagement;
