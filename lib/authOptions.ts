import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { AuthOptions } from "next-auth";
import bcrypt from "bcrypt";
import { UserController } from "@/controllers/UserController";
import crypto from "crypto";
import { Role } from "@/types/role";
export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),

    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        if (!credentials) return null;
        const { email, password } = credentials;
        const reqId = crypto.randomUUID();

        // 1) Fetch the user by email
        const user = await UserController.getUserByEmail(reqId, email);
        if (!user || !user.password) {
          return null; // no user or no password field
        }

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
          return null;
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },


  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const reqId = crypto.randomUUID();
        const existingUser = await UserController.getUserByEmail(reqId, user.email!);
        
        if (!existingUser) {
          // Create user with your custom schema
          await UserController.createUser(reqId, {
            name: user.name!,
            email: user.email!,
            password: crypto.randomUUID(), // Random password for OAuth users
            role: Role.BUYER,
          });
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      // Called when a user logs in or token is updated
      if (user) {
        if (account?.provider === "google") {
          // For Google OAuth, fetch the user from database to get proper fields
          const reqId = crypto.randomUUID();
          const dbUser = await UserController.getUserByEmail(reqId, user.email!);
          if (dbUser) {
            token.id = dbUser._id.toString();
            token.email = dbUser.email;
            token.name = dbUser.name;
            token.role = dbUser.role;
          }
        } else {
          // For credentials login, use user object directly
          token.id = user.id;
          token.email = user.email;
          token.name = user.name;
          token.role = user.role || Role.BUYER;
        }
      }
      return token;
    },

    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};