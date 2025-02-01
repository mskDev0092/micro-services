import passport from "passport";
import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import { GraphQLLocalStrategy } from "graphql-passport";

export const configurePassport = () => {
  // Serialize user to save the user ID in the session
  passport.serializeUser((user, done) => {
    console.log("Serializing user:", user.id); // Debugging line
    done(null, user.id); // Store user ID in session
  });

  // Deserialize user to retrieve user details from the session
  passport.deserializeUser(async (id, done) => {
    console.log("Deserializing user:", id); // Debugging line
    try {
      const user = await User.findById(id);
      if (!user) {
        console.error("Error: User not found during deserialization");
        return done(new Error("User not found"));
      }
      done(null, user); // Attach user object to session
    } catch (err) {
      console.error("Error in deserialization:", err); // Catch any DB issues
      done(err); // Pass error to callback
    }
  });

  // Define GraphQLLocalStrategy for authentication
  passport.use(
    new GraphQLLocalStrategy(async (email, password, done) => {
      try {
        // Check if the user exists with the given email
        const user = await User.findOne({ email });
        if (!user) {
          console.error("Invalid email or password: User not found");
          return done(null, false, { message: "Invalid email or password" });
        }

        // Compare password with hashed version in DB
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
          console.error("Invalid email or password: Password mismatch");
          return done(null, false, { message: "Invalid email or password" });
        }

        console.log("User authenticated successfully:", user.id);
        return done(null, user); // Return user object upon success
      } catch (err) {
        console.error("Error in authentication:", err);
        return done(err); // Handle any errors during authentication
      }
    })
  );
};
