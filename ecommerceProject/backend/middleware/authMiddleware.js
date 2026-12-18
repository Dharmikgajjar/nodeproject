const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');
const { asyncHandler } = require('../utils');


const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  let decoded;
  try {
    decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  const Model = decoded.role === 'admin' ? Admin : User;
  const account = await Model.findById(decoded.id);
  if (!account) return res.status(401).json({ message: 'Account no longer exists' });

  req.account = account;
  req.user = account;
  req.role = decoded.role;
  next();
});

const adminOnly = (req, res, next) => {
  if (req.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

const customerOnly = (req, res, next) => {
  if (req.role !== 'user') {
    return res.status(403).json({ message: 'Customer account required' });
  }
  next();
};

module.exports = { protect, adminOnly, customerOnly };
