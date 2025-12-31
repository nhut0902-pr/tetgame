import { SignJWT, jwtVerify } from 'jose';

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'tet2026-default-secret');

export interface UserToken {
    userId: number;
    username: string;
    displayName: string;
    role: string;
}

// Create user session token
export const createUserToken = async (userId: number, username: string, displayName: string, role: string) => {
    const token = await new SignJWT({ userId, username, displayName, role })
        .setProtectedHeader({ alg: 'HS256' })
        .setExpirationTime('7d')
        .setIssuedAt()
        .sign(secret);

    return token;
};

// Verify user token
export const verifyUserToken = async (token: string): Promise<UserToken | null> => {
    try {
        const { payload } = await jwtVerify(token, secret);
        return {
            userId: payload.userId as number,
            username: payload.username as string,
            displayName: payload.displayName as string,
            role: payload.role as string,
        };
    } catch {
        return null;
    }
};

// Simple password hashing (for demo - use bcrypt in production)
export const hashPassword = (password: string): string => {
    // Simple hash for demo purposes
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return `tet2026_${Math.abs(hash).toString(16)}`;
};

// Verify password
export const verifyPassword = (password: string, hash: string): boolean => {
    return hashPassword(password) === hash;
};
