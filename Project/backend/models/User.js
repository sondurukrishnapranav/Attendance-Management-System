const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  // PDF requires 'manager', Zip used 'admin'. We stick to PDF.
  role: { type: String, enum: ['employee', 'manager'], default: 'employee' },
  employeeId: { type: String, unique: true },
  department: { type: String, default: 'General' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);