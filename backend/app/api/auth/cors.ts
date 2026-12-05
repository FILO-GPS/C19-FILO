import { NextRequest } from 'next/server';

export function getCorsHeaders(request: NextRequest): Record<string, string> {
  const allowedOrigin = process.env.FRONTEND_URL ?? 'http://localhost:3000';
  const requestOrigin = request.headers.get('origin');
  const origin =
    requestOrigin === allowedOrigin || requestOrigin === 'http://127.0.0.1:3000'
      ? requestOrigin
      : allowedOrigin;

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}
