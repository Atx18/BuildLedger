import { logger } from "@/middlewares/logger";
import { UserService } from "@/services/UserService"; 

export const UserController = {
  async getUserById(reqId: string, id: string) {
    try {
      logger.info(`Fetching user with ID: ${id}`, { reqId });
      return await UserService.getById(id);
    } catch (error) {
      logger.error("Error fetching user", error as Error, { reqId });
      throw new Error("Error fetching user");
    }
  },
  async updateUser(reqId: string, id: string, data: { name?: string; phone?: string; profileImage?: string }) {
    try {
      logger.info(`Updating user ${id}`, { reqId, data });
      return await UserService.updateUser(id, data);
    } catch (error) {
      logger.error("Error updating user", error as Error, { reqId });
      throw new Error("Error updating user");
    }
  },

  async getUsers(reqId: string, { offset, limit }: { offset: number; limit: number }) {
    try {
      logger.info(`Fetching users offset: ${offset}, limit: ${limit}`, { reqId });
      return await UserService.getAll({ offset, limit });
    } catch (error) {
      logger.error("Error fetching users", error as Error, { reqId });
      throw new Error("Error fetching users");
    }
  },

  async getUserByEmail(reqId: string, email: string) {
    try {
      logger.info(`Fetching user with email: ${email}`, { reqId });
      return await UserService.getByEmail(email);
    } catch (error) {
      logger.error("Error fetching user by email", error as Error, { reqId });
      return null;
    }
  },

  async createUser(
    reqId: string,
    { name, email, password, role }: { name: string; email: string; password: string; role: string }
  ) {
    try {
      logger.info(`Creating user with email: ${email}`, { reqId });
      return await UserService.createUser({ name, email, password, role });
    } catch (error) {
      logger.error("Error creating user", error as Error, { reqId });
      throw new Error("Error creating user");
    }
  },
};
