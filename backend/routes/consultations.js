const express = require('express');
const User = require('../models/User');
const Consultation = require('../models/Consultation');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/consultations/experts — list all experts
router.get('/experts', protect, async (req, res) => {
  try {
    const experts = await User.find({ role: 'expert' }).select('-password');
    return res.json(experts);
  } catch (err) {
    console.error('Get experts error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/consultations/history/:expertId — get chat history
router.get('/history/:expertId', protect, async (req, res) => {
  try {
    const ids = [req.user._id.toString(), req.params.expertId].sort();
    const roomId = `consultation_${ids[0]}_${ids[1]}`;

    const consultation = await Consultation.findOne({ roomId }).populate(
      'messages.sender',
      'name role avatar'
    );

    return res.json(consultation || { messages: [] });
  } catch (err) {
    console.error('Get history error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
