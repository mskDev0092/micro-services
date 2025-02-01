import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { GraphQLError } from "graphql";

const userResolver = {
  Mutation: {
    signUp: async (_, { input }, context) => {
      try {
        const { username, name, email, password, role } = input;
        if (!username || !name || !email || !password || !role) {
          throw new GraphQLError("All fields are required", {
            extensions: { code: "BAD_REQUEST" },
          });
        }

        // Check if user exists (fetch only necessary field)
        const existingUser = await User.findOne({ email }).select("_id");
        if (existingUser) {
          throw new GraphQLError("User already exists", {
            extensions: { code: "USER_EXISTS" },
          });
        }

        // Hash the password securely
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
          username,
          name,
          email,
          password: hashedPassword,
          role,
          profilePicture: null,
        });

        // Using passport's login function directly after user creation
        await context.login(newUser); // Assuming `context.login` integrates with Passport
        return newUser;
      } catch (err) {
        console.error("Error in signUp:", err);
        throw new GraphQLError(err.message || "Internal Server Error", {
          extensions: { code: "INTERNAL_ERROR" },
        });
      }
    },

    login: async (_, { input }, context) => {
      try {
        const { email, password } = input;
        if (!email || !password) {
          throw new GraphQLError("All fields are required", {
            extensions: { code: "BAD_REQUEST" },
          });
        }

        // Authenticate using passport with GraphQLLocalStrategy
        const { user } = await context.authenticate("graphql-local", {
          email,
          password,
        });

        // After successful authentication, login the user
        await context.login(user); // Passport login function
        return user;
      } catch (err) {
        console.error("Error in login:", err);
        throw new GraphQLError(err.message || "Invalid Credentials", {
          extensions: { code: "AUTH_ERROR" },
        });
      }
    },

    logout: async (_, __, context) => {
      try {
        // Use passport's logout method to clear session
        await context.logout();

        // Manually destroy the session and clear cookie
        context.req.session.destroy((err) => {
          if (err) throw err;
        });
        context.res.clearCookie("connect.sid", { httpOnly: true });

        return { message: "Logged out successfully" };
      } catch (err) {
        console.error("Error in logout:", err);
        throw new GraphQLError("Logout failed", {
          extensions: { code: "LOGOUT_ERROR" },
        });
      }
    },
  },

  Query: {
    authUser: async (_, __, context) => {
      try {
        // Retrieve authenticated user from the context (set by passport)
        const user = await context.getUser();
        if (!user)
          throw new GraphQLError("Not authenticated", {
            extensions: { code: "UNAUTHENTICATED" },
          });

        // Return only necessary fields
        return {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          name: user.name,
        };
      } catch (err) {
        console.error("Error in authUser:", err);
        throw new GraphQLError("Internal Server Error", {
          extensions: { code: "INTERNAL_ERROR" },
        });
      }
    },

    user: async (_, { userId }) => {
      try {
        // Fetch only needed fields for performance
        const user = await User.findById(userId).select(
          "username email role name profilePicture"
        );
        if (!user)
          throw new GraphQLError("User not found", {
            extensions: { code: "USER_NOT_FOUND" },
          });

        return user;
      } catch (err) {
        console.error("Error in user query:", err);
        throw new GraphQLError(err.message || "Error getting user", {
          extensions: { code: "INTERNAL_ERROR" },
        });
      }
    },
  },
};

export default userResolver;
