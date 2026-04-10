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

dotenv.config();

const app = express();
const httpServer = http.createServer(app);

if (process.env.MONGO_URI && process.env.SESSION_SECRET) {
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
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
      },
      store: store,
    })
  );

  try {
    const { configurePassport } = await import("./passport/passport.config.js");
    configurePassport();
    app.use(passport.initialize());
    app.use(passport.session());

    app.use((req, res, next) => {
      if (req.isAuthenticated()) {
        const sessionExpiration = req.session.cookie.expires;
        if (sessionExpiration && new Date(sessionExpiration) < new Date()) {
          req.logout((err) => {
            if (err) console.error("Error logging out:", err);
            res.redirect("/login");
          });
        } else {
          next();
        }
      } else {
        next();
      }
    });
  } catch (e) {
    console.warn("⚠️  Passport not configured - continuing without auth");
  }
} else {
  console.warn("⚠️  Missing MONGO_URI or SESSION_SECRET - running without session store");
}

const server = new ApolloServer({
  typeDefs: mergedTypeDefs,
  resolvers: mergedResolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
});

await server.start();

app.use(
  "/graphql",
  cors({ origin: "*", credentials: true }),
  express.json(),
  expressMiddleware(server, {
    context: async ({ req, res }) => buildContext({ req, res }),
  })
);

await new Promise((resolve) => httpServer.listen({ port: 4000 }, resolve));
await connectDB();

let cron;
try {
  const job = (await import("./cron.js")).default;
  job.start();
} catch (e) {
  console.warn("⚠️  Cron job not loaded");
}

console.log(`🚀 Server ready at http://localhost:4000/graphql`);