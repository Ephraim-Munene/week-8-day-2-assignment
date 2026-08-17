// index.js
// ============================================================================
// This is the entry point of our Express server.
// When you run `npm run dev`, Node executes THIS file first.
// ============================================================================

// Load environment variables (PORT, DATABASE_URL) from the .env file.
import "dotenv/config";

// express is the web framework we use to build the API.
import express from "express";

// cors lets the React frontend (running on a different port) talk to this API.
// Without it, the browser would block the requests as a "cross-origin" issue.
import cors from "cors";

// Import the products router we built in routes/products.js.
import productsRouter from "./routes/products.js";

// Create the Express app.
const app = express();

// --- Middleware -------------------------------------------------------------
// Middleware is code that runs on EVERY request before it reaches a route.
app.use(cors());          // allow requests from other origins (the React app)
app.use(express.json());  // automatically parse JSON request bodies

// --- Routes -----------------------------------------------------------------
// Mount the products router at /api/products.
// So a request to /api/products?page=2 will be handled by routes/products.js.
app.use("/api/products", productsRouter);

// A simple welcome route so visiting the API root in a browser
// shows something friendly instead of a 404.
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the products API!",
    endpoints: {
      products: "/api/products?page=1&limit=10",
      withSorting: "/api/products?sort=price&order=asc",
      withCategory: "/api/products?category=Beverages",
      withSearch: "/api/products?search=tea",
    },
  });
});

// --- Start the server -------------------------------------------------------
// Read the port from .env, defaulting to 5000 if it is not set.
const PORT = process.env.PORT || 5000;

// app.listen starts the server and makes it listen for requests.
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});