const mongoose = require('mongoose');

/**
 * Student Schema
 * Defines the structure, data types, uniqueness constraints, and custom
 * validation messages for student documents stored in MongoDB.
 */
const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long.'],
      maxlength: [50, 'Name cannot exceed 50 characters.']
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address.'
      ]
    },
    rollNo: {
      type: String,
      required: [true, 'Roll number is required.'],
      unique: true,
      trim: true
    },
    course: {
      type: String,
      required: [true, 'Course name is required.'],
      trim: true
    },
    age: {
      type: Number,
      required: [true, 'Age is required.'],
      min: [16, 'Age must be at least 16.'],
      max: [60, 'Age cannot exceed 60.']
    }
  },
  {
    // Automatically adds createdAt and updatedAt fields to every document
    timestamps: true
  }
);

module.exports = mongoose.model('Student', studentSchema);
