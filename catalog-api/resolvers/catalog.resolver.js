import mongoose from "mongoose";
import Product from "../models/product.model.js";
//hi
const catalogResolvers = {
  Query: {
    getCatalog: async () => {
      try {
        return await Product.find();
      } catch (error) {
        console.error("Error fetching catalog:", error);
        throw new Error("Failed to fetch catalog.");
      }
    },
    getCatalogById: async (_, { id }) => {
      try {
        // Validate the MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(id)) {
          throw new Error("Invalid product ID.");
        }

        const product = await Product.findById(id);
        if (!product) {
          throw new Error("Product not found.");
        }

        return product;
      } catch (error) {
        console.error("Error fetching product by ID:", error);
        throw new Error("Failed to fetch product.");
      }
    },
  },
  Mutation: {
    addCatalog: async (_, args) => {
      try {
        const newCatalog = new Product({
          name: args.name,
          description: args.description,
          price: args.price,
          category: args.category,
          imageUrl: args.imageUrl,
          seller: {
            name: args.sellerName,
            rating: args.sellerRating,
            contact: args.sellerContact,
          },
        });

        const savedProduct = await newCatalog.save();
        return savedProduct;
      } catch (error) {
        console.error("Error adding new catalog:", error);
        throw new Error("Failed to add catalog.");
      }
    },
  },
};

export default catalogResolvers;
