import jwt from "jsonwebtoken";

export const protectRoute = (req, res, next) => {
   try {
     // get token from headers
    const authHeader = req.headers.authorization;

    if(!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "No token, authorization denied"});
    };

    //extract token
    const token = authHeader.split(" ")[1];

    if(!token) {
        return res.status(401).json({ message: "Invalid token"});
    };

    // verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    //attach user to request
    req.user = decoded;

    // continue to next middleware/route
    next();
   } catch (error) {
    console.error(error);
    return res.status(401).json({
        message: "Token is not valid"
    });
   };
}