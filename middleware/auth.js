const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY || "GG");
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

const authorizeRole = (requiredRole) => {
  return (req, res, next) => { 
    if (!req.user || req.user.role_id !== requiredRole) {
      return res.status(403).json({ message: "Only MANAGER can access this resource" });
    }
    next();
  };
};

module.exports = { authMiddleware, authorizeRole };
