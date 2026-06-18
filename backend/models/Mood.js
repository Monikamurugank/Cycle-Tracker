const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mood: {
      type: String,
      enum: ['happy', 'sad', 'angry', 'excited', 'anxious', 'tired'],
      required: [true, 'Mood is required'],
    },
    journal: {
      type: String,
      trim: true,
      maxlength: [1000, 'Journal entry cannot exceed 1000 characters'],
      default: '',
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Mood', moodSchema);
