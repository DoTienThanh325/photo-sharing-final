const jwt = require("jsonwebtoken");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(400).json({ message: "User is not currently logged in" });
    }
    const token = authHeader.split(" ")[1];
    const match = jwt.verify(token, process.env.JWT_SECRET);

    if (!match) {
      return res.status(400).json({ message: "User is not currently logged in" });
    }
    req.user = match;
    next();
  } catch (err) {
    return res.status(401).json({ message: "error: " + err });
  }
};

module.exports = authMiddleware;