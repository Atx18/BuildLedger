import { NextRequest } from "next/server";
import { UserController } from "@/controllers/UserController";
import { ApiResponse } from "@/lib/apiResponse";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";

// POST: Sign up a new user
export const POST = routeWrapper(async (
  request: NextRequest,
  context,
  reqId: string
) => {
  try {
    const { name, email, password, role } = await request.json();

    // Validate role
    if (![Role.ADMIN, Role.BUYER].includes(role)) {
      return ApiResponse.error("Invalid role", 400);
    }

    // TODO: Only allow ADMIN creation by ADMINs (optional, for security)
    // You can add authentication here if needed

    const user = await UserController.createUser(reqId, {
      name,
      email,
      password,
      role,
    });
    return ApiResponse.success(user);
  } catch (error) {
    return ApiResponse.error((error as Error).message, 500);
  }
});

// GET: Get user by email
export const GET = routeWrapper(async (
  request: NextRequest,
  context,
  reqId: string
) => {
  const userData = await request.json();
  const UserFound = await UserController.getUserByEmail(reqId, userData.email);
  if (!UserFound) {
    return ApiResponse.notFound("User not found");
  }
  return ApiResponse.success(UserFound);
});
