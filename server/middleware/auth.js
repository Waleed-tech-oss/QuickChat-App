import User from "../models/User.js";
import jwt from "jsonwebtoken";

// Middleware to protect routes
export const protectRoute = async (req, res, next)=>{
    try {
        // Client token formats:
        // 1) headers.token = <jwt>
        // 2) Authorization: Bearer <jwt>
        const tokenFromHeader = req.headers.token;
        const authorization = req.headers.authorization;

        const token = tokenFromHeader
            || (authorization?.startsWith("Bearer ") ? authorization.slice(7) : authorization);

        if (!token) {
            return res.status(403).json({ success: false, message: "No token provided" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const decodedUserId = decoded.userId;

        const user = await User.findById(decodedUserId).select("-password");

        if(!user) return res.json({ success: false, message: "User not found" });

        req.user = user;
        next();
    } catch (error) {
        console.log(error.message);
        res.status(403).json({ success: false, message: error.message });
    }
}



