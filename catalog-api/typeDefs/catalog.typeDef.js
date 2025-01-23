const catalogTypeDefs = `#graphql
  type Seller {
    name: String!
    rating: Float!
    contact: String!
  }

  type Catalog {
    id: ID!
    name: String!
    description: String!
    price: Float!
    category: String!
    imageUrl: String!
    seller: Seller!
    updatedAt: String!
  }

  type Query {
    getCatalog: [Catalog!]!
    getCatalogById(id: ID!): Catalog
  }

  type Mutation {
    addCatalog(
      name: String!
      description: String!
      price: Float!
      category: String!
      imageUrl: String!
      sellerName: String!
      sellerRating: Float!
      sellerContact: String!
    ): Catalog!
  }
`;
export default catalogTypeDefs;
