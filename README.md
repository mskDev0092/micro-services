# microservices-api

> ⚠️ **Note**: These microservices are not actively maintained. The frontend (Next.js) is the primary focus.

## Status

- **Auth API**: Unmaintained - GraphQL Apollo server for authentication (register, login, logout, RBAC)
- **Catalog API**: Unmaintained - GraphQL Apollo server for product CRUD operations

## Quick Start (if you want to run them)

```bash
# Auth API (port 4000)
cd micro-services/auth-api
npm install
npm run dev

# Catalog API (port 5000)
cd micro-services/catalog-api
npm install
npm run dev
```

> **Note**: Requires MongoDB. Create `.env` files with `MONGO_URI` and `SESSION_SECRET`.