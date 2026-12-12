const jwt = require("jsonwebtoken");

function getJwtSecret() {
  return process.env.JWT_SECRET || "agentos-dev-fallback-secret-change-in-prod";
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    req.userId = payload.userId;
    req.userEmail = payload.email;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session token." });
  }
}

module.exports = {
  requireAuth,
  getJwtSecret,
};
