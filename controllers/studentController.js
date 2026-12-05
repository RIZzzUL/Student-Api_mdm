const mongoose = require('mongoose');
const Student = require('../models/Student');

/**
 * Escapes special RegExp characters in user search strings to prevent
 * invalid regex syntax errors or ReDoS issues.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Extracts only the allowed Student fields from req.body.
 */
function pickStudentFields(body = {}) {
  const payload = {};
  if (body.name !== undefined) payload.name = body.name;
  if (body.email !== undefined) payload.email = body.email;
  if (body.rollNo !== undefined) payload.rollNo = body.rollNo;
  if (body.course !== undefined) payload.course = body.course;
  if (body.age !== undefined) payload.age = body.age;
  return payload;
}

/**
 * POST /api/students
 * Creates a new student record and returns HTTP 201.
 */
async function createStudent(req, res, next) {
  try {
    const student = await Student.create(pickStudentFields(req.body));
    return res.status(201).json({
      success: true,
      data: student,
      message: 'Student created successfully.',
      errors: null
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/students
 * Lists students sorted newest-first.
 * Supports optional query filters:
 *   - ?search= (case-insensitive regex match across name, rollNo, email)
 *   - ?course= (filter by course name)
 */
async function getStudents(req, res, next) {
  try {
    const { search, course } = req.query;
    const filter = {};

    if (typeof search === 'string' && search.trim() !== '') {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ name: regex }, { rollNo: regex }, { email: regex }];
    }

    if (typeof course === 'string' && course.trim() !== '') {
      filter.course = new RegExp(`^${escapeRegex(course.trim())}$`, 'i');
    }

    const students = await Student.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      data: students,
      message: 'Students fetched successfully.',
      errors: null
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/students/:id
 * Fetches a single student by MongoDB ObjectId.
 */
async function getStudentById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Invalid ID format',
        errors: [{ field: 'id', message: 'Invalid ID format' }]
      });
    }

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Student not found.',
        errors: [{ field: 'id', message: 'No student exists with the provided ID.' }]
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
      message: 'Student fetched successfully.',
      errors: null
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/students/:id
 * Updates an existing student while enforcing schema validators.
 */
async function updateStudent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Invalid ID format',
        errors: [{ field: 'id', message: 'Invalid ID format' }]
      });
    }

    const student = await Student.findByIdAndUpdate(id, pickStudentFields(req.body), {
      new: true,
      runValidators: true
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Student not found.',
        errors: [{ field: 'id', message: 'No student exists with the provided ID.' }]
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
      message: 'Student updated successfully.',
      errors: null
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/students/:id
 * Deletes a student record by MongoDB ObjectId.
 */
async function deleteStudent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Invalid ID format',
        errors: [{ field: 'id', message: 'Invalid ID format' }]
      });
    }

    const student = await Student.findByIdAndDelete(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Student not found.',
        errors: [{ field: 'id', message: 'No student exists with the provided ID.' }]
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
      message: 'Student deleted successfully.',
      errors: null
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent
};
