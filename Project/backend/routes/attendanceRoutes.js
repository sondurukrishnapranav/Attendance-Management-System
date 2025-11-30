const express = require('express');
const router = express.Router();
const { 
  checkIn, 
  checkOut, 
  getMyHistory, 
  getAllAttendance, 
  getEmployeeStats, 
  getManagerStats 
} = require('../controllers/attendanceController');
const { protect, managerOnly } = require('../middleware/authMiddleware');

// Employee Routes
router.post('/checkin', protect, checkIn);
router.post('/checkout', protect, checkOut);
router.get('/my-history', protect, getMyHistory);
router.get('/dashboard/employee', protect, getEmployeeStats);

// Manager Routes
router.get('/all', protect, managerOnly, getAllAttendance);
router.get('/dashboard/manager', protect, managerOnly, getManagerStats);

module.exports = router;