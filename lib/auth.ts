import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export interface AuthUser {
  id: number;
  email: string;
  role: string;
}

export const verifyToken = (token: string): AuthUser | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthUser;
  } catch (error) {
    return null;
  }
};

export const getAuthUser = (req: NextRequest): AuthUser | null => {
  const authHeader = req.headers.get('authorization');
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return null;
  return verifyToken(token);
};

export const unauthorizedResponse = (message = 'Unauthorized') => {
  return NextResponse.json({ error: message }, { status: 401 });
};

export const forbiddenResponse = (message = 'Forbidden') => {
  return NextResponse.json({ error: message }, { status: 403 });
};
