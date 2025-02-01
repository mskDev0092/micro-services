import mongoose from "mongoose";
import Product from "../models/product.model.js";
import { GraphQLError } from "graphql";

const catalogResolvers = {
  Query: {
    getCatalog: async (_, { first = 10, after }) => {
      try {
        const query = after
          ? { _id: { $gt: new mongoose.Types.ObjectId(after) } }
          : {};

        const products = await Product.find(query)
          .sort({ _id: 1 }) // Sort in ascending order
          .limit(first)
          .select("_id name description price category imageUrl seller")
          .lean();

        return {
          edges: products.map((product) => ({
            node: { ...product, id: product._id.toString() },
            cursor: product._id.toString(),
          })),
          pageInfo: {
            hasNextPage: products.length === first, // If we got 'first' items, more might exist
            endCursor:
              products.length > 0
                ? products[products.length - 1]._id.toString()
                : null,
          },
        };
      } catch (error) {
        console.error("Error fetching catalog:", error);
        throw new GraphQLError("Failed to fetch catalog.", {
          extensions: { code: "INTERNAL_ERROR" },
        });
      }
    },

    getCatalogById: async (_, { id }) => {
      try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
          throw new GraphQLError("Invalid product ID.", {
            extensions: { code: "INVALID_INPUT" },
          });
        }

        const product = await Product.findById(id)
          .select("_id name description price category imageUrl seller")
          .lean();

        if (!product) {
          throw new GraphQLError("Product not found.", {
            extensions: { code: "NOT_FOUND" },
          });
        }

        // Map _id to id
        return {
          ...product,
          id: product._id.toString(),
        };
      } catch (error) {
        console.error("Error fetching product by ID:", error);
        throw new GraphQLError("Failed to fetch product.", {
          extensions: { code: "INTERNAL_ERROR" },
        });
      }
    },
  },

  Mutation: {
    addCatalog: async (_, { input }) => {
      try {
        const { name, description, price, category, imageUrl, seller } = input;

        const newCatalog = new Product({
          name,
          description,
          price,
          category,
          imageUrl,
          seller,
        });

        const savedProduct = await newCatalog.save();

        return {
          ...savedProduct.toObject(),
          id: savedProduct._id.toString(), // Map _id to id after saving
        };
      } catch (error) {
        console.error("Error adding new catalog:", error);
        throw new GraphQLError("Failed to add catalog.", {
          extensions: { code: "INTERNAL_ERROR" },
        });
      }
    },
  },
};

export default catalogResolvers;
