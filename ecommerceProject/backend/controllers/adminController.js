const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { asyncHandler } = require('../utils');

const signToken = (id) => jwt.sign({ id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1d' });
const publicAdmin = (a) => ({ _id: a._id, name: a.name, email: a.email, role: a.role });

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

  const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
  if (!admin || !(await admin.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json({ token: signToken(admin._id), admin: publicAdmin(admin) });
});

exports.getProfile = asyncHandler(async (req, res) => {
  res.json(publicAdmin(req.account));
});
