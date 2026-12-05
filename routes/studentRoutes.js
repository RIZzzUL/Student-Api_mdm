const express = require('express');
const {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent
} = require('../controllers/studentController');

const router = express.Router();

// Collection routes: /api/students
router.route('/').get(getStudents).post(createStudent);

// Resource routes: /api/students/:id
router.route('/:id').get(getStudentById).put(updateStudent).delete(deleteStudent);

module.exports = router;
