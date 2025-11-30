const express = require('express');
const router = express.Router();
const { protect, managerOnly } = require('../middleware/authMiddleware');
const User = require('../models/User');
const Attendance = require('../models/Attendance');

// @desc    Get All Users
// @route   GET /api/manager/users
router.get('/users', protect, managerOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// @desc    Delete User & Their Attendance
// @route   DELETE /api/manager/users/:id
router.delete('/users/:id', protect, managerOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Delete user
    await User.findByIdAndDelete(req.params.id);
    // Delete their attendance records (Clean up)
    await Attendance.deleteMany({ userId: req.params.id });

    res.json({ message: 'User and attendance records removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// @desc    Update User Role/Dept
// @route   PUT /api/manager/users/:id
router.put('/users/:id', protect, managerOnly, async (req, res) => {
  try {
    const { role, department } = req.body;
    const user = await User.findById(req.params.id);

    if (user) {
      user.role = role || user.role;
      user.department = department || user.department;
      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        role: updatedUser.role,
        department: updatedUser.department
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Update failed' });
  }
});

// @desc    Manual Attendance Add/Update (This was missing)
// @route   POST /api/manager/attendance
router.post('/attendance', protect, managerOnly, async (req, res) => {
  const { userId, date, status } = req.body;
  try {
    // Normalize date to start of day to prevent duplicates
    const queryDate = new Date(date);
    queryDate.setHours(0,0,0,0);
    const nextDay = new Date(queryDate);
    nextDay.setDate(nextDay.getDate() + 1);

    let attendance = await Attendance.findOne({ 
      userId, 
      date: { $gte: queryDate, $lt: nextDay } 
    });

    if (attendance) {
      attendance.status = status;
      await attendance.save();
      return res.json({ message: 'Attendance updated' });
    }

    attendance = await Attendance.create({
      userId,
      date: queryDate,
      status,
      // Default times for manual entry (9 AM to 5 PM)
      checkInTime: new Date(queryDate.setHours(9, 0, 0)),
      checkOutTime: new Date(queryDate.setHours(17, 0, 0)),
      totalHours: 8
    });

    res.json({ message: 'Attendance added manually' });
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;