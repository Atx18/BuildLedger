
import mongoose from "mongoose";
import { routeWrapper } from "@/lib/routeWrapper";
import { ApiResponse } from "@/lib/apiResponse";
import { FormController } from "@/controllers/FormController";

export const GET = routeWrapper(async (req: Request) => {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return ApiResponse.error("Missing form ID");
  }
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return ApiResponse.error("Invalid form ID");
  }
  const objectId = new mongoose.Types.ObjectId(id);
  const form = await FormController.getFormById(objectId, id);
  if (!form) {
    return ApiResponse.notFound("Form not found");
  }
  return ApiResponse.success({
    title: form.title,
    fields: form.fields,
  });
});