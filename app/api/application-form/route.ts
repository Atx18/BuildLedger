import { ApplicationController } from "@/controllers/ApplicationController";
import { ApiResponse } from "@/lib/apiResponse";
import { routeWrapper } from "@/lib/routeWrapper";
import { NextRequest } from "next/server";
import { randomUUID } from "crypto";

export const GET = routeWrapper(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const reqId = randomUUID();

  if (!id) {
    return ApiResponse.error("Missing id query parameter", 400);
  }

  const form = await ApplicationController.getFormById(reqId, id);

  if (!form) {
    return ApiResponse.notFound("Form not found");
  }

  return ApiResponse.success(form);
});
