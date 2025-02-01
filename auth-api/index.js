import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";

import passport from "passport";
import session from "express-session";
import connectMongo from "connect-mongodb-session";

import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";

import { buildContext } from "graphql-passport";

import mergedResolvers from "./resolvers/index.js";
import mergedTypeDefs from "./typeDefs/index.js";

import { connectDB } from "./db/connectDB.js";
import { configurePassport } from "./passport/passport.config.js";

import job from "./cron.js";

dotenv.config();
configurePassport();

job.start();

const app = express();
const httpServer = http.createServer(app);
const MongoDBStore = connectMongo(session);

const store = new MongoDBStore({
  uri: process.env.MONGO_URI,
  collection: "sessions",
});

store.on("error", (err) => console.log(err));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7, // Session expires in 7 days
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Secure cookie in production
    },
    store: store,
  })
);

// Initialize Passport.js
app.use(passport.initialize());
app.use(passport.session());

// Session expiration check middleware
app.use((req, res, next) => {
  if (req.isAuthenticated()) {
    const sessionExpiration = req.session.cookie.expires;
    if (sessionExpiration && new Date(sessionExpiration) < new Date()) {
      req.logout((err) => {
        if (err) {
          console.error("Error logging out:", err);
        }
        res.redirect("/login"); // Redirect to login or return an API response
      });
    } else {
      next();
    }
  } else {
    next();
  }
});

const server = new ApolloServer({
  typeDefs: mergedTypeDefs,
  resolvers: mergedResolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
});

await server.start();

app.use(
  "/graphql",
  cors({
    origin: "*", // Allowing all origins; refine this for production
    credentials: true,
  }),
  express.json(),
  expressMiddleware(server, {
    context: async ({ req, res }) => buildContext({ req, res }),
  })
);

await new Promise((resolve) => httpServer.listen({ port: 4000 }, resolve));
await connectDB();

console.log(`\uD83D\uDE80 Server ready at http://localhost:4000/graphql`);
