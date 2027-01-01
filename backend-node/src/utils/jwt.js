import jwt from "jsonwebtoken";
import { use } from "react";

const ACCESS_TOKEN_EXPIRES_IN = process.env.ACCESS_TOKEN_EXPIRES_IN || "15m";
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || "7d";

const JWT_SECRET = process.env.JWT_SECRET || "change-me-secret-key";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "change-me-refresh-key";

export const generateAccessToken = (user) => {
    return jwt.sign({
        sub: user.id,
        email: user.email,
        role: user.role
    },
        JWT_SECRET,
        {
            expiresIn: ACCESS_TOKEN_EXPIRES_IN
        }
    )
}

export const generateRefreshToken = (user) => {
    return jwt.sign({
        sub: user.id,
        tokenType: "refresh"
    },
        JWT_REFRESH_SECRET,
        {
            expiresIn: REFRESH_TOKEN_EXPIRES_IN
        }
    )
}

export const verifyAccessToken = (token) => {
    return jwt.verify(token, JWT_SECRET);
}

export const verifyRefreshToken = (token) => {
    return jwt.verify(token, JWT_REFRESH_SECRET);
}