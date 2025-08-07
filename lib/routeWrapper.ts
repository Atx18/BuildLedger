// src/lib/routeWrapper.ts
import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { ApiResponse } from "./apiResponse";

// This matches exactly what Next.js expects for route handlers
export function routeWrapper<T = Promise<void>>(
  handler: (
    request: NextRequest,
    context: { params: T },
    requestId: string
  ) => Promise<Response>
) {
  return async (
    request: NextRequest,
    context: { params: T }
  ): Promise<Response> => {
    // Generate or use existing request ID
    const requestId = request.headers.get("X-Request-Id") || nanoid();

    try {
      // Execute the handler with request ID available
      const response = await handler(request, context, requestId);

      // Ensure response has request ID header
      if (response instanceof NextResponse) {
        response.headers.set("X-Request-Id", requestId);
      }

      return response;
    } catch (error) {
      // For any uncaught errors, ensure we still return a response with the request ID
      const errorResponse =
        error instanceof Response
          ? error
          : ApiResponse.error(
              (error as Error).message || "Internal server error",
              500
            )

      // Add request ID to error response headers
      if (errorResponse instanceof NextResponse) {
        errorResponse.headers.set("X-Request-Id", requestId);
      }

      return errorResponse;
    }
  };
}
