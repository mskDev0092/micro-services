import { mergeResolvers } from "@graphql-tools/merge";

import catalogResolvers from "./catalog.resolver.js";

const mergedResolvers = mergeResolvers([catalogResolvers]);

export default mergedResolvers;
