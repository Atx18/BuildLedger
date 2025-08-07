import "@/lib/mongoose";
import bcrypt from "bcrypt";
import User from "@/schemas/User";
import { ErrorMessages } from "@/lib/constants";
import { logger } from "@/middlewares/logger";

export const UserService = {
  async getById(id: string) {
    try {
      const user = await User.findById(id);
      if (!user) throw new Error("User not found");
      return user;
    } catch (error) {
      logger.error("Error fetching user:", error as Error);
      throw new Error(ErrorMessages.DB_ERROR);
    }
  },

  async getByEmail(email: string) {
    try {
      const user = await User.findOne({ email });
      if (!user) throw new Error("User not found");
      return user;
    } catch (error) {
      logger.error("Error fetching user:", error as Error);
      throw new Error(ErrorMessages.DB_ERROR);
    }
  },

  async getAll({ offset, limit }: { offset: number; limit: number }) {
    try {
      const users = await User.find().skip(offset).limit(limit);
      return users;
    } catch (error) {
      logger.error("Error fetching users:", error as Error);
      throw new Error(ErrorMessages.DB_ERROR);
    }
  },
  async updateUser(
    id: string,
    { name, phone, profileImage }: { name?: string; phone?: string; profileImage?: string }
  ) {
    try {
      const updated = await User.findByIdAndUpdate(
        id,
        { $set: { name, phone, profileImage } },
        { new: true, runValidators: true }
      );
      if (!updated) throw new Error("User not found");
      return updated;
    } catch (err) {
      logger.error("Error updating user:", err as Error);
      throw new Error("DB_ERROR");
    }
  },

 async createUser({
  name,
  email,
  password,
  role,
}: {
  name: string;
  email: string;
  password: string;
  role: string;
}) {
  try {
    const SALT_ROUNDS = 10;
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role,
    });

    return await newUser.save();
  } catch (error) {
    logger.error("Error creating user:", error as Error);
    throw new Error(ErrorMessages.DB_ERROR);
  }
},

};
