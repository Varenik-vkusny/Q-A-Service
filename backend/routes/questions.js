const express = require('express');
const Question = require('../models/Question');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/questions — get all questions
router.get('/', async (req, res) => {
  try {
    const { search, tag } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { body: { $regex: search, $options: 'i' } },
      ];
    }

    if (tag) {
      filter.tags = tag.toLowerCase();
    }

    const questions = await Question.find(filter)
      .populate('author', 'name email role avatar')
      .sort({ createdAt: -1 });

    return res.json(questions);
  } catch (err) {
    console.error('Get questions error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/questions/:id — get single question with answers
router.get('/:id', async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
      .populate('author', 'name email role avatar')
      .populate('answers.author', 'name email role avatar');

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    return res.json(question);
  } catch (err) {
    console.error('Get question error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/questions — create question (protected)
router.post('/', protect, async (req, res) => {
  try {
    const { title, body, tags } = req.body;

    if (!title || !body) {
      return res.status(400).json({ message: 'Title and body are required' });
    }

    const parsedTags = Array.isArray(tags)
      ? tags
      : tags
      ? tags.split(',').map((t) => t.trim())
      : [];

    const question = await Question.create({
      title,
      body,
      tags: parsedTags,
      author: req.user._id,
    });

    await question.populate('author', 'name email role avatar');

    return res.status(201).json(question);
  } catch (err) {
    console.error('Create question error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/questions/:id/answers — add answer (protected)
router.post('/:id/answers', protect, async (req, res) => {
  try {
    const { body } = req.body;

    if (!body) {
      return res.status(400).json({ message: 'Answer body is required' });
    }

    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    question.answers.push({ body, author: req.user._id });
    await question.save();
    await question.populate('answers.author', 'name email role avatar');

    return res.status(201).json(question);
  } catch (err) {
    console.error('Add answer error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/questions/:id — update question (owner only)
router.put('/:id', protect, async (req, res) => {
  try {
    const { title, body, tags } = req.body;
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    if (question.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (title) question.title = title;
    if (body) question.body = body;
    if (tags) {
      question.tags = Array.isArray(tags)
        ? tags
        : tags.split(',').map((t) => t.trim());
    }

    await question.save();
    await question.populate('author', 'name email role avatar');

    return res.json(question);
  } catch (err) {
    console.error('Update question error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/questions/:id — delete question (owner only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    if (question.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await question.deleteOne();
    return res.json({ message: 'Question deleted' });
  } catch (err) {
    console.error('Delete question error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
