import passport from "passport";
import bcrypt from "bcryptjs";

import User from "../models/user.model.js";
import { GraphQLLocalStrategy } from "graphql-passport";

export const configurePassport = () => {
  // Serialize user to save the user ID in the session
  passport.serializeUser((user, done) => {
    console.log("Serializing user:", user.id);
    done(null, user.id);
  });

  // Deserialize user to retrieve user details from the session
  passport.deserializeUser(async (id, done) => {
    console.log("Deserializing user:", id);
    try {
      const user = await User.findById(id);
      if (!user) {
        return done(new Error("User not found"));
      }
      done(null, user);
    } catch (err) {
      console.error("Error in deserialization:", err);
      done(err);
    }
  });

  // Define GraphQLLocalStrategy for authentication
  passport.use(
    new GraphQLLocalStrategy(async (email, password, done) => {
      try {
        const user = await User.findOne({ email });

        if (!user) {
          console.error("Invalid email or password: User not found");
          return done(null, false, { message: "Invalid email or password" });
        }

        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
          console.error("Invalid email or password: Password mismatch");
          return done(null, false, { message: "Invalid email or password" });
        }

        console.log("User authenticated successfully:", user.id);
        return done(null, user);
      } catch (err) {
        console.error("Error in authentication:", err);
        return done(err);
      }
    })
  );
};
