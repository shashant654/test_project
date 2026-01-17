// routes/templates.js
const express = require('express');
const router = express.Router();
const ResponseTemplate = require('../models/responseTemplate');
const { simulateDelay } = require('../utils/helpers');
const { v4: uuidv4 } = require('uuid');

// Get all templates with optional filtering
router.get('/', async (req, res, next) => {
  try {
    const { category, isShared, createdBy } = req.query;
    
    // Build filter object
    const filter = {};
    if (category) filter.category = category;
    if (isShared !== undefined) filter.isShared = isShared === 'true';
    if (createdBy) filter.createdBy = createdBy;
    
    const templates = await ResponseTemplate.find(filter).sort({ createdAt: -1 });
    
    await simulateDelay(200);
    
    res.json(templates);
  } catch (error) {
    next(error);
  }
});

// Get a specific template by ID
router.get('/:id', async (req, res, next) => {
  try {
    const template = await ResponseTemplate.findOne({ id: req.params.id });
    
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }
    
    await simulateDelay(200);
    
    res.json(template);
  } catch (error) {
    next(error);
  }
});

// Create a new template
router.post('/', async (req, res, next) => {
  try {
    const { name, category, content, variables, createdBy, isShared } = req.body;
    
    if (!name || !category || !content) {
      return res.status(400).json({ message: 'Name, category, and content are required' });
    }
    
    const templateId = uuidv4();
    
    const newTemplate = new ResponseTemplate({
      id: templateId,
      name,
      category,
      content,
      variables: variables || [],
      createdBy: createdBy || 'system',
      isShared: isShared || false
    });
    
    await newTemplate.save();
    
    await simulateDelay(300);
    
    res.status(201).json({
      message: 'Template created successfully',
      id: templateId,
      ...newTemplate.toObject()
    });
  } catch (error) {
    next(error);
  }
});

// Update a template
router.patch('/:id', async (req, res, next) => {
  try {
    const { name, category, content, variables, isShared } = req.body;
    
    const template = await ResponseTemplate.findOne({ id: req.params.id });
    
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }
    
    // Update only provided fields
    if (name !== undefined) template.name = name;
    if (category !== undefined) template.category = category;
    if (content !== undefined) template.content = content;
    if (variables !== undefined) template.variables = variables;
    if (isShared !== undefined) template.isShared = isShared;
    
    await template.save();
    
    await simulateDelay(300);
    
    res.json({
      message: 'Template updated successfully',
      ...template.toObject()
    });
  } catch (error) {
    next(error);
  }
});

// Delete a template
router.delete('/:id', async (req, res, next) => {
  try {
    const template = await ResponseTemplate.findOneAndDelete({ id: req.params.id });
    
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }
    
    await simulateDelay(200);
    
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
