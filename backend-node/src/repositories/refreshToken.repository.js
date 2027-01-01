import { prisma } from "../config/database.js";

export const createRefreshToken = async ({
    userId,
    tokenHash,
    expiresAt,
}) => {
    return prisma.refreshToken.create({
        data: {
            userId,
            tokenHash,
            expiresAt,
        },
    });
};

export const findRefreshTokenByHash = async (tokenHash) => {
    return prisma.refreshToken.findUnique({
        where: {
            tokenHash,
        },
        include: {
            user: true,
        },
    });
};

export const revokeRefreshToken = async (id) => {
    return prisma.refreshToken.update({
        where: {
            id,
        },
        data: {
            revokedAt: new Date(),
        },
    });
};

export const rotateRefreshToken = async ({
    oldTokenId,
    userId,
    tokenHash,
    expiresAt,
}) => {
    return prisma.$transaction(async (tx) => {
        await tx.refreshToken.update({
            where: {
                id: oldTokenId,
            },
            data: {
                revokedAt: new Date(),
            },
        });

        const newToken = await tx.refreshToken.create({
            data: {
                userId,
                tokenHash,
                expiresAt,
            },
        });

        return newToken;
    });
};