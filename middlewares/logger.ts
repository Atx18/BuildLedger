/* eslint-disable @typescript-eslint/no-explicit-any */
// src/middlewares/logger.ts
import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';

// Logger interface for dependency injection
export interface Logger {
  info(message: string, meta?: Record<string, any>): void;
  error(message: string, error?: Error, meta?: Record<string, any>): void;
  warn(message: string, meta?: Record<string, any>): void;
  debug(message: string, meta?: Record<string, any>): void;
}

// Simple console logger implementation
export class ConsoleLogger implements Logger {
  info(message: string, meta?: Record<string, any>) {
    console.log(`[INFO] ${message}`, meta || '');
  }

  error(message: string, error?: Error, meta?: Record<string, any>) {
    console.error(`[ERROR] ${message}`, error || '', meta || '');
  }

  warn(message: string, meta?: Record<string, any>) {
    console.warn(`[WARN] ${message}`, meta || '');
  }

  debug(message: string, meta?: Record<string, any>) {
    console.debug(`[DEBUG] ${message}`, meta || '');
  }
}

// Default logger instance
export const logger = new ConsoleLogger();

// Request logger middleware
export async function requestLoggerMiddleware(
  req: NextRequest,
  next: () => Promise<NextResponse>
) {
  const requestId = nanoid();
  const startTime = Date.now();
  const method = req.method;
  const url = req.url;
  
  // Add request ID to headers for tracking through the request lifecycle
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('X-Request-Id', requestId);
  
  // Log the incoming request
  logger.info(`Incoming request ${method} ${url}`, {
    requestId,
    method,
    url,
    userAgent: req.headers.get('user-agent'),
    referer: req.headers.get('referer'),
  });

  try {
    // Process the request
    const response = await next();
    
    // Calculate duration
    const duration = Date.now() - startTime;
    
    // Log the response
    logger.info(`Request completed ${method} ${url}`, {
      requestId,
      status: response.status,
      duration: `${duration}ms`,
    });
    
    // Add response headers
    response.headers.set('X-Request-Id', requestId);
    response.headers.set('X-Response-Time', `${duration}ms`);
    
    return response;
  } catch (error) {
    // Log any errors
    const duration = Date.now() - startTime;
    logger.error(`Request failed ${method} ${url}`, error as Error, {
      requestId,
      duration: `${duration}ms`,
    });
    
    // Re-throw for the error handler middleware to catch
    throw error;
  }
}