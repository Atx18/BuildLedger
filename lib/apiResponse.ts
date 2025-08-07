/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";

export const ApiResponse = {
  success: (data: any) => {
    return NextResponse.json(
      {
        success: true,
        data,
      },
      {
        status: 200,
      }
    );
  },
  error: (message: string, statusCode: number = 400) => {
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      {
        status: statusCode,
      }
    );
  },
  unauthorized: (message: string = "Unauthorized Access") => {
    return NextResponse.json(
      {
        error: message,
      },
      {
        status: 401,
      }
    );
  },
  forbidden: (message: string = "Forbidden Access") => {
    return NextResponse.json(
      {
        error: message,
      },
      {
        status: 403,
      }
    );
  },
  notFound: (message: string) => {
    return NextResponse.json(
      {
        error: message,
      },
      {
        status: 404,
      }
    );
  },
  serverError: (message: string = "Internal Server Error") => {
    return NextResponse.json(
      {
        error: message,
      },
      {
        status: 500,
      }
    );
  },
};
