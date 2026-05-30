# 🛒 PriceRadar — Smart Electronics Price Comparison

A production-ready full-stack **Next.js 14** application for comparing electronics prices across Amazon, Flipkart, and Croma.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Database:** SQLite (Local file, zero configuration)
- **ORM:** Prisma
- **Charts:** Chart.js + react-chartjs-2
- **Styling:** Vanilla CSS with custom design tokens

## Features Included
- **Real-time Price Scraping:** Fetch live prices (with simulated data fallback if blocked).
- **Price Comparison Bar Chart:** Visual bar charts comparing current prices.
- **Enhanced Product Details:** Key highlights, "What's in the Box", spec grids.
- **Customer Reviews:** Aggregated ratings, breakdown bars, and review cards from multiple retailers.
- **User Authentication:** Secure email/password login and signup using encrypted cookies.
- **Rich Seed Data:** 22 products across 9 categories with 90-day price histories and 130+ reviews.

---

## 🚀 How to Start the Website Locally

Because this project uses **SQLite**, there is no complex database software (like PostgreSQL or Docker) to install! All database data lives in a simple local file (`prisma/dev.db`).

### Prerequisites
- **Node.js** (v18 or higher recommended)

### Step 1: Install Dependencies
Open your terminal in the project folder and run:
```bash
npm install
```

### Step 2: Set Up the Database & Seed Data
You need to generate the Prisma client so the app understands the schema, push the schema to create the SQLite file, and populate it with our massive seed data (Products, Reviews, Prices).

Run this combined setup command:
```bash
npx prisma generate
npx prisma db push
npm run db:seed
```
*(You should see success messages ending with "Seeding complete!")*

### Step 3: Start the Development Server
Once seeded, start the Next.js development server:
```bash
npm run dev
```

### Step 4: Open in Web Browser
Open your browser (Chrome, Safari, Edge, etc.) and navigate to:
**👉 http://localhost:3000**

---

## 💡 Troubleshooting

**1. "Error: Cannot find module '@prisma/client'"**
Run `npx prisma generate` again to rebuild the Prisma client bindings.

**2. "PrismaClientInitializationError: Unable to open database file"**
Make sure you ran the push command (`npx prisma db push`) to create the physical `dev.db` file inside the `prisma/` folder.

**3. "Port 3000 is already in use"**
If you already have something running on port 3000, Next.js will automatically use another port (like 3001 or 3002). Look at your terminal output to find the correct `http://localhost:XXXX` link to click.

**4. How do I clear the database and start fresh?**
Simply delete the `prisma/dev.db` file, then re-run Step 2 above.

---

## 📊 Viewing the Database UI
Prisma comes with a built-in visual database editor. To view or edit products, users, or prices manually:
1. Open a new terminal tab in the project folder.
2. Run: `npm run db:studio`
3. A new browser tab will open at `http://localhost:5555` showing all your SQLite tables.
