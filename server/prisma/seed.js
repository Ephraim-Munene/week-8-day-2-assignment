// seed.js
// ============================================================================
// This script fills the database with sample products so we have data to test
// pagination, infinite scroll, sorting and filtering.
//
// HOW TO RUN:   npx prisma db seed   (or simply)   node prisma/seed.js
// ============================================================================

// Import the Prisma client we generated earlier.
// The client is our "bridge" between JavaScript and the SQLite database.
import { PrismaClient } from "../generated/prisma/client.ts";
// Prisma 7 needs a "driver adapter" to actually talk to the database.
// better-sqlite3 is a fast, beginner-friendly library for reading/writing SQLite files.
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

// Create the adapter, pointing at our database file.
// SQLite only needs the file path - it does not need a username, password or server.
const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" });

// Create one instance of the PrismaClient that the whole script will use,
// passing in our adapter so it knows how to connect.
const prisma = new PrismaClient({ adapter });

// This is our catalogue of real Kenyan products.
// Each product has: name, price (in KES), category and a short description.
// The `createdAt` timestamp is added automatically by the database
// (thanks to `@default(now())` in the schema), so we do NOT provide it here.
const products = [
  // ---- Beverages ----
  { name: "Ketepa Tea", price: 300, category: "Beverages", description: "Classic Kenyan black tea, 250g pack" },
  { name: "Tusker Lager", price: 250, category: "Beverages", description: "Iconic Kenyan lager beer, 500ml" },
  { name: "Afia Juice - Mango", price: 150, category: "Beverages", description: "100% pure mango juice, 500ml" },
  { name: "Kericho Gold Tea", price: 450, category: "Beverages", description: "Premium Kericho tea leaves, 500g" },
  { name: "Nescafe Coffee", price: 350, category: "Beverages", description: "Instant coffee granules, 100g" },
  { name: "Afia Juice - Pineapple", price: 150, category: "Beverages", description: "Pure pineapple juice, 500ml" },
  { name: "Stoney Tangawizi", price: 160, category: "Beverages", description: "Ginger flavoured sparkling drink, 300ml" },
  { name: "Krest Bitter Lemon", price: 140, category: "Beverages", description: "Bitter lemon soda, 300ml" },
  { name: "Parmalat Fresh Milk", price: 120, category: "Beverages", description: "Fresh UHT whole milk, 500ml" },
  { name: "Dormans Arabica Coffee", price: 780, category: "Beverages", description: "Ground arabica coffee beans, 250g" },

  // ---- Food Staples ----
  { name: "Unga Wa Dona", price: 180, category: "Food Staples", description: "Maize meal flour, 2kg" },
  { name: "Mama Ngina Pilau Masala", price: 90, category: "Food Staples", description: "Mixed spices for pilau rice, 50g" },
  { name: "Royco Beef Stock", price: 60, category: "Food Staples", description: "Beef flavoured stock cubes, 12 pack" },
  { name: "Pasta - Penne", price: 130, category: "Food Staples", description: "Italian style penne pasta, 500g" },
  { name: "Jik Bleach", price: 75, category: "Food Staples", description: "Household disinfectant bleach, 1L" },
  { name: "Cooking Oil - 5L", price: 1200, category: "Food Staples", description: "Refined vegetable cooking oil, 5L" },
  { name: "Brown Sugar 2kg", price: 320, category: "Food Staples", description: "Soft brown sugar, 2kg" },
  { name: "Basmati Rice 5kg", price: 1100, category: "Food Staples", description: "Premium basmati rice, 5kg bag" },
  { name: "Wheat Flour 2kg", price: 250, category: "Food Staples", description: "All purpose wheat flour, 2kg" },
  { name: "Tomato Sauce 500g", price: 150, category: "Food Staples", description: "Rich tomato ketchup sauce, 500g" },

  // ---- Snacks ----
  { name: "Krackles", price: 40, category: "Snacks", description: "Salted potato crisps, 60g" },
  { name: "Casino Bar", price: 60, category: "Snacks", description: "Chocolate biscuit bar" },
  { name: "Big Big Chewing Gum", price: 30, category: "Snacks", description: "Classic bubble gum pack" },
  { name: "Tropical Heat Crips", price: 45, category: "Snacks", description: "Peri peri flavoured crisps, 60g" },
  { name: "Ritz Crackers", price: 120, category: "Snacks", description: "Buttery round crackers, 200g" },
  { name: "Mr. Pretzel", price: 80, category: "Snacks", description: "Salted pretzel twists, 100g" },
  { name: "Fruit & Nut Chocolate", price: 220, category: "Snacks", description: "Milk chocolate with fruit and nuts, 150g" },
  { name: "Peanut Butter 350g", price: 280, category: "Snacks", description: "Creamy peanut butter spread, 350g" },
  { name: "Popcorn - Butter", price: 110, category: "Snacks", description: "Microwave butter popcorn, 100g" },
  { name: "Jam Donuts (4pk)", price: 150, category: "Snacks", description: "Fresh jam filled donuts, pack of 4" },

  // ---- Personal Care ----
  { name: "Colgate Toothpaste", price: 120, category: "Personal Care", description: "Fresh mint toothpaste, 125g" },
  { name: "Lux Soap - 3 bars", price: 95, category: "Personal Care", description: "Beauty soap multipack, 3 bars" },
  { name: "Sunlight Bar Soap", price: 55, category: "Personal Care", description: "Laundry bar soap, 250g" },
  { name: "L'Oréal Shampoo", price: 550, category: "Personal Care", description: "Nourishing shampoo, 250ml" },
  { name: "Vaseline Body Lotion", price: 320, category: "Personal Care", description: "Intensive care body lotion, 400ml" },
  { name: "Always Sanitary Pads", price: 190, category: "Personal Care", description: "Ultra clean sanitary pads, 12 pack" },
  { name: "Gillette Razor", price: 240, category: "Personal Care", description: "Double edge razor with 5 blades" },
  { name: "Dettol Antiseptic", price: 260, category: "Personal Care", description: "Antiseptic disinfectant liquid, 250ml" },
  { name: "Nivea Men Deodorant", price: 380, category: "Personal Care", description: "Active dry roll-on deodorant, 50ml" },
  { name: "Nice & Lovely Relaxer", price: 450, category: "Personal Care", description: "Hair relaxer with natural oils" },

  // ---- Household ----
  { name: "Surf Detergent 1kg", price: 340, category: "Household", description: "Washing powder detergent, 1kg" },
  { name: "Mr. Muscle Cleaner", price: 290, category: "Household", description: "All purpose kitchen cleaner, 500ml" },
  { name: "Sponges (5pk)", price: 70, category: "Household", description: "Kitchen cleaning sponges, pack of 5" },
  { name: "Plastic Bucket 12L", price: 320, category: "Household", description: "Sturdy plastic bucket, 12 litres" },
  { name: "Omo Powder 2kg", price: 560, category: "Household", description: "Deep clean washing powder, 2kg" },
  { name: "Dishwashing Liquid 750ml", price: 210, category: "Household", description: "Lemon scented dish soap, 750ml" },
  { name: "Broom - Local", price: 120, category: "Household", description: "Traditional sisal broom" },
  { name: "Laundry Basket", price: 450, category: "Household", description: "Large woven laundry basket" },
  { name: "Scouring Pads (3pk)", price: 85, category: "Household", description: "Steel wool scouring pads, pack of 3" },
  { name: "Refill Gas Canister", price: 2100, category: "Household", description: "13kg LPG cooking gas refill" },

  // ---- Electronics ----
  { name: "Phone Charger", price: 350, category: "Electronics", description: "USB fast charger with cable" },
  { name: "Earphones", price: 500, category: "Electronics", description: "Wired in-ear earphones with mic" },
  { name: "Power Bank 10000mAh", price: 2500, category: "Electronics", description: "Portable power bank, 10000mAh" },
  { name: "Electric Kettle 1.5L", price: 1800, category: "Electronics", description: "Stainless steel electric kettle" },
  { name: "LED Bulb 9W", price: 150, category: "Electronics", description: "Energy saving LED light bulb" },
  { name: "Bluetooth Speaker", price: 2000, category: "Electronics", description: "Portable bluetooth speaker" },
  { name: "Extension Cord", price: 800, category: "Electronics", description: "4-way surge protected extension cord" },
  { name: "USB Cable", price: 200, category: "Electronics", description: "USB to Type-C fast charging cable" },
  { name: "Flashlight", price: 450, category: "Electronics", description: "Rechargeable LED flashlight" },
  { name: "Digital Thermometer", price: 600, category: "Electronics", description: "Digital body thermometer" },
];

async function main() {
  console.log("Seeding database with products...");

  // Clear any existing products first, so re-running the seed script
  // does NOT create duplicate rows. This makes the script safe to run again.
  await prisma.product.deleteMany();

  // Loop over every product in our array and insert it into the database.
  // `prisma.product.create()` adds one row to the Product table.
  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  // Count how many rows are now in the table and print it as confirmation.
  const count = await prisma.product.count();
  console.log(`✅ Done! Seeded ${count} products in total.`);
}

// main() is async, so it returns a Promise.
// We run it, and when it finishes we close the database connection.
// The `.finally()` makes sure the connection is closed even if an error happens.
main()
  .then(async () => {
    await prisma.$disconnect(); // close the connection to SQLite
  })
  .catch(async (e) => {
    console.error(e); // print any error to the console
    await prisma.$disconnect();
    process.exit(1); // exit with a non-zero code so we know something failed
  });