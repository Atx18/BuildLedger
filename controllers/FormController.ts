import mongoose from "mongoose";
import { Form } from "@/schemas/Form";

export const FormController = {
  async getFormById(reqId: mongoose.Types.ObjectId, id: string) {
    console.log(`[${reqId}] Fetching form by id: ${id}`);
    const form = await Form.findById(id);
    return form;
  },

  async getFormByName(reqId: mongoose.Types.ObjectId, name: string) {
    console.log(`[${reqId}] Fetching form by name: ${name}`);
    const form = await Form.findOne({ name });
    return form;
  },

  async getFormByCreator(reqId: mongoose.Types.ObjectId, userId: string) {
    console.log(`[${reqId}] Fetching form created by user: ${userId}`);
    const form = await Form.findOne({
      createdBy: new mongoose.Types.ObjectId(userId),
    })
    return form;
  },
};
