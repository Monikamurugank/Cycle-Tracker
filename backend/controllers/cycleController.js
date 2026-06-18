const Cycle = require('../models/Cycle');
const { predictNextCycle } = require('../utils/prediction');

/**
 * @desc    Get all cycles for user + prediction data
 * @route   GET /api/cycles
 * @access  Private
 */
const getCycles = async (req, res) => {
  try {
    const cycles = await Cycle.find({ userId: req.user._id }).sort({ startDate: -1 });
    const prediction = predictNextCycle(cycles);
    res.json({ cycles, prediction });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get single cycle by ID
 * @route   GET /api/cycles/:id
 * @access  Private
 */
const getCycleById = async (req, res) => {
  try {
    const cycle = await Cycle.findOne({ _id: req.params.id, userId: req.user._id });
    if (!cycle) return res.status(404).json({ message: 'Cycle entry not found' });
    res.json(cycle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Create a new cycle entry
 * @route   POST /api/cycles
 * @access  Private
 */
const createCycle = async (req, res) => {
  try {
    const { startDate, endDate, flow, symptoms, painLevel, notes } = req.body;

    if (!startDate) return res.status(400).json({ message: 'Start date is required' });

    const cycle = await Cycle.create({
      userId: req.user._id,
      startDate,
      endDate: endDate || null,
      flow,
      symptoms: symptoms || [],
      painLevel,
      notes,
    });

    res.status(201).json(cycle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update a cycle entry
 * @route   PUT /api/cycles/:id
 * @access  Private
 */
const updateCycle = async (req, res) => {
  try {
    const cycle = await Cycle.findOne({ _id: req.params.id, userId: req.user._id });
    if (!cycle) return res.status(404).json({ message: 'Cycle entry not found' });

    const { startDate, endDate, flow, symptoms, painLevel, notes } = req.body;

    cycle.startDate = startDate || cycle.startDate;
    cycle.endDate = endDate !== undefined ? endDate : cycle.endDate;
    cycle.flow = flow || cycle.flow;
    cycle.symptoms = symptoms !== undefined ? symptoms : cycle.symptoms;
    cycle.painLevel = painLevel !== undefined ? painLevel : cycle.painLevel;
    cycle.notes = notes !== undefined ? notes : cycle.notes;

    const updated = await cycle.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete a cycle entry
 * @route   DELETE /api/cycles/:id
 * @access  Private
 */
const deleteCycle = async (req, res) => {
  try {
    const cycle = await Cycle.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!cycle) return res.status(404).json({ message: 'Cycle entry not found' });
    res.json({ message: 'Cycle entry deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCycles, getCycleById, createCycle, updateCycle, deleteCycle };
