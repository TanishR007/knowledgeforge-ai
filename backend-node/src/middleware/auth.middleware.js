import { verifyAccessToken } from "../utils/jwt.js";

export const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            const error = new Error("Authorization header is required");
            error.statusCode = 401;
            throw error;
        }

        if (!authHeader.startsWith("Bearer ")) {
            const error = new Error("Invalid authorization format");
            error.statusCode = 401;
            throw error;
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            const error = new Error("Access token is required");
            error.statusCode = 401;
            throw error;
        }

        const decoded = verifyAccessToken(token);

        req.user = {
            id: decoded.sub,
            email: decoded.email,
            role: decoded.role,
        };

        next();
    } catch (error) {
        error.statusCode = 401;
        error.message = "Invalid or expired access token";

        next(error);
    }
};