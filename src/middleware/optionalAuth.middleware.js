import jwt from "jsonwebtoken";

export const optionalAuth = async (req, res, next) => {
  try {

    const authHeader = req.headers.authorization;

    // No token → continue normally
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next();
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request
    req.user = decoded;

    next();

  } catch (error) {

    // Ignore invalid tokens and continue
    next();

  }
};