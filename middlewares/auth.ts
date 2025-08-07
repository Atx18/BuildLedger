import { getToken, JWT } from "next-auth/jwt";
import { NextRequest } from "next/server";
import {Role} from "@/types/role";
export type AuthMiddlewareResult = {
    token: JWT | null;
    status: 'success' | 'error';
}

const secret = process.env.NEXTAUTH_SECRET;

export const checkAuth = async (req: NextRequest): Promise<AuthMiddlewareResult> => {
    try {
        const token = await getToken({ req, secret });
        return { token, status: token ? 'success' : 'error' };
    } catch {
        return { token: null, status: 'error' };
    }
}

export const checkRoles = (token: JWT | null, roles: Role[]): boolean => {
    if (!token || !token.role) {
        return false;
    }
    
    const userRoles = Array.isArray(token.role) ? token.role : [token.role];
    return roles.some(role => userRoles.includes(role));
}

export const checkOwnership = (token: JWT | null, id: string): boolean => {
    if (!token || !token.id) {
        return false;
    }
    
    return token.id === id;
}

 