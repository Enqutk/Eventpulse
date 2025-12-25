const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

const requireOrganizer = (req, res, next) => {
  const role = req.user.role?.toLowerCase();
  if (role !== 'organizer') {
    return res.status(403).json({ error: 'Organizer access required' });
  }
  next();
};

const requireAdmin = (req, res, next) => {
  const role = req.user.role?.toLowerCase();
  if (role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

const requireAdminOrOrganizer = (req, res, next) => {
  const role = req.user.role?.toLowerCase();
  if (role !== 'admin' && role !== 'organizer') {
    return res.status(403).json({ error: 'Admin or Organizer access required' });
  }
  next();
};

module.exports = { authenticateToken, requireOrganizer, requireAdmin, requireAdminOrOrganizer };

