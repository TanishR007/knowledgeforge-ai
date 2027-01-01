import { createUser, findUserByEmail } from "../repositories/user.repository.js";
import { hashPassword, comparePassword, } from "../utils/password.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import { createRefreshToken, findRefreshTokenByHash, revokeRefreshToken, rotateRefreshToken } from "../repositories/refreshToken.repository.js";
import { hashToken } from "../utils/token.js";
import { getRefreshTokenExpiry } from "../utils/tokenExpiry.js";

export const registerUser = async ({
    name,
    email,
    password,
}) => {
    const existingUser = await findUserByEmail(email);

    if (existingUser) {
        const error = new Error("User already exists");
        error.statusCode = 409;
        throw error;
    }

    const passwordHash = await hashPassword(password);

    const user = await createUser({
        name,
        email,
        passwordHash,
    });

    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
};

export const loginUser = async ({
    email,
    password,
}) => {
    const user = await findUserByEmail(email);

    if (!user) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const passwordMatches = await comparePassword(
        password,
        user.passwordHash
    );

    if (!passwordMatches) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    const tokenHash = hashToken(refreshToken);
    const expiresAt = getRefreshTokenExpiry();

    await createRefreshToken({
        userId: user.id,
        tokenHash,
        expiresAt,
    });

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
        accessToken,
        refreshToken,
    };
};

export const refreshUserToken = async (refreshToken) => {
    if (!refreshToken) {
        const error = new Error("Refresh token is required");
        error.statusCode = 401;
        throw error;
    }

    let decoded;

    try {
        decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
        const authError = new Error("Invalid or expired refresh token");
        authError.statusCode = 401;
        throw authError;
    }

    if (decoded.tokenType !== "refresh") {
        const error = new Error("Invalid refresh token");
        error.statusCode = 401;
        throw error;
    }

    const tokenHash = hashToken(refreshToken);

    const storedToken = await findRefreshTokenByHash(tokenHash);

    if (!storedToken) {
        const error = new Error("Refresh token not found");
        error.statusCode = 401;
        throw error;
    }

    if (storedToken.revokedAt) {
        const error = new Error("Refresh token has been revoked");
        error.statusCode = 401;
        throw error;
    }

    if (storedToken.expiresAt <= new Date()) {
        const error = new Error("Refresh token has expired");
        error.statusCode = 401;
        throw error;
    }

    if (storedToken.user.id !== decoded.sub) {
        const error = new Error("Invalid refresh token");
        error.statusCode = 401;
        throw error;
    }

    const user = storedToken.user;

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    const newTokenHash = hashToken(newRefreshToken);
    const newExpiresAt = getRefreshTokenExpiry();

    await rotateRefreshToken({
        oldTokenId: storedToken.id,
        userId: user.id,
        tokenHash: newTokenHash,
        expiresAt: newExpiresAt,
    });

    return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
    };
};

export const logoutUser = async (refreshToken) => {
    if (!refreshToken) {
        return;
    }

    const tokenHash = hashToken(refreshToken);
    const storedToken = await findRefreshTokenByHash(tokenHash);

    if (!storedToken) {
        return;
    }

    if (storedToken.revokedAt) {
        return;
    }

    await revokeRefreshToken(storedToken.id);
};