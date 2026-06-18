const Mood = require('../models/Mood');

/**
 * @desc    Get all mood entries for user
 * @route   GET /api/moods
 * @access  Private
 */
const getMoods = async (req, res) => {
  try {
    const moods = await Mood.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(moods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Create a mood entry
 * @route   POST /api/moods
 * @access  Private
 */
const createMood = async (req, res) => {
  try {
    const { mood, journal, date } = req.body;
    if (!mood) return res.status(400).json({ message: 'Mood is required' });

    const entry = await Mood.create({ userId: req.user._id, mood, journal, date: date || Date.now() });
    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update a mood entry
 * @route   PUT /api/moods/:id
 * @access  Private
 */
const updateMood = async (req, res) => {
  try {
    const entry = await Mood.findOne({ _id: req.params.id, userId: req.user._id });
    if (!entry) return res.status(404).json({ message: 'Mood entry not found' });

    const { mood, journal, date } = req.body;
    entry.mood = mood || entry.mood;
    entry.journal = journal !== undefined ? journal : entry.journal;
    entry.date = date || entry.date;

    const updated = await entry.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete a mood entry
 * @route   DELETE /api/moods/:id
 * @access  Private
 */
const deleteMood = async (req, res) => {
  try {
    const entry = await Mood.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!entry) return res.status(404).json({ message: 'Mood entry not found' });
    res.json({ message: 'Mood entry deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMoods, createMood, updateMood, deleteMood };
