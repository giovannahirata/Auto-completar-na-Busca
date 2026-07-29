export const typeDefs = `#graphql
  type Query {
    suggestions(query: String!): [String!]!
  }
`;