import { NextRequest, NextResponse } from 'next/server';

/**
 * Executes a chain of middleware functions in sequence
 * 
 * @param req The Next.js request object
 * @param middlewares Array of middleware functions to execute in sequence
 * @returns The final NextResponse after all middleware has been executed
 */
export async function executeMiddlewareChain(
  req: NextRequest,
  middlewares: Array<(req: NextRequest, next: () => Promise<NextResponse>) => Promise<NextResponse>>
): Promise<NextResponse> {
  // Create a chain of middleware executions
  const executeChain = async (index: number): Promise<NextResponse> => {
    // If we've gone through all middleware, return a default response
    if (index >= middlewares.length) {
      return NextResponse.next();
    }

    // Execute the current middleware with the next middleware in the chain
    return await middlewares[index](req, () => executeChain(index + 1));
  };

  // Start the chain
  return executeChain(0);
}