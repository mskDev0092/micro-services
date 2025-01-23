import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  imageUrl: { type: String, required: true },
  seller: {
    name: { type: String, required: true },
    rating: { type: Number, required: true },
    contact: { type: String, required: true },
  },
  updatedAt: { type: Date, default: Date.now },
});

// Export the model
const Product =
  mongoose.models.Product || mongoose.model("Product", ProductSchema);

export default Product;
