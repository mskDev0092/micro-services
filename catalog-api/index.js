import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";

import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";

import mergedTypeDefs from "./typeDefs/index.js"; // GraphQL type definitions
import mergedResolvers from "./resolvers/index.js"; // Resolvers for queries/mutations
import { connectDB } from "./db/connectDB.js"; // MongoDB connection logic

dotenv.config(); // Load environment variables from .env file

// Connect to the database
await connectDB();

const app = express(); // Initialize Express
const httpServer = http.createServer(app); // HTTP server for Apollo

// Initialize Apollo Server
const server = new ApolloServer({
  typeDefs: mergedTypeDefs, // Use your imported type definitions
  resolvers: mergedResolvers, // Use your imported resolvers
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })], // Graceful shutdown support
});

// Start Apollo Server
await server.start();

// Middleware for GraphQL
app.use(
  "/graphql",
  cors({
    origin: "*", // Allow all origins; restrict for production as needed
  }),
  express.json(), // Parse incoming JSON requests
  expressMiddleware(server, {
    context: async ({ req }) => {
      // Custom context logic if needed (e.g., authentication, user data)
      return { req };
    },
  })
);

// Start HTTP server
const PORT = process.env.PORT || 5000; // Default to port 5000 if not specified
httpServer.listen(PORT, () => {
  console.log(`🚀 Server ready at http://localhost:${PORT}/graphql`);
});
