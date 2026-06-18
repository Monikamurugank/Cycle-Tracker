const mongoose = require('mongoose');

const cycleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      default: null,
    },
    cycleLength: {
      type: Number, // Auto-calculated in days
      default: null,
    },
    flow: {
      type: String,
      enum: ['light', 'medium', 'heavy'],
      default: 'medium',
    },
    symptoms: {
      type: [String],
      enum: ['cramps', 'headache', 'acne', 'bloating', 'nausea', 'fatigue'],
      default: [],
    },
    painLevel: {
      type: Number,
      min: [1, 'Pain level must be at least 1'],
      max: [10, 'Pain level cannot exceed 10'],
      default: 1,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

// Auto-calculate cycleLength when endDate is set
cycleSchema.pre('save', function () {
  if (this.startDate && this.endDate) {
    const diff = new Date(this.endDate) - new Date(this.startDate);
    this.cycleLength = Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
});

module.exports = mongoose.model('Cycle', cycleSchema);
