import express from "express";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import path from "path";
import cors from "cors";

// --- Simple JSON Database System ---
const DB_FILE = path.join(process.cwd(), "db.json");

const initDb = () => {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      categories: [
        { id: 1, name: "Housing", color: "#4f46e5" },
        { id: 2, name: "Transportation", color: "#ef4444" },
        { id: 3, name: "Groceries", color: "#10b981" },
        { id: 4, name: "Health", color: "#f59e0b" },
        { id: 5, name: "Utilities", color: "#8b5cf6" },
        { id: 6, name: "Shopping", color: "#ec4899" },
        { id: 7, name: "Income", color: "#06b6d4" },
        { id: 8, name: "Education", color: "#6366f1" },
        { id: 9, name: "Entertainment", color: "#f43f5e" },
        { id: 10, name: "Miscellaneous", color: "#64748b" }
      ],
      transactions: [],
      budgets: [
        { category_id: 1, amount: 15000 },
        { category_id: 2, amount: 8000 },
        { category_id: 3, amount: 5000 },
        { category_id: 4, amount: 3000 },
        { category_id: 5, amount: 4000 },
        { category_id: 8, amount: 2000 }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
  }
};

const getDb = () => JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
const saveDb = (data: any) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

async function startServer() {
  initDb();
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API ROUTES
  
  app.get("/api/transactions", (req, res) => {
    const db = getDb();
    const joined = db.transactions.map((t: any) => {
      const cat = db.categories.find((c: any) => c.id === t.category_id);
      return { ...t, category_name: cat?.name, category_color: cat?.color };
    }).sort((a: any, b: any) => b.date.localeCompare(a.date));
    res.json(joined);
  });

  app.get("/api/budgets", (req, res) => {
    const db = getDb();
    res.json(db.budgets);
  });

  app.get("/api/analytics/budget-comparison", (req, res) => {
    const db = getDb();
    const currentMonth = new Date().toISOString().substring(0, 7);
    
    const comparison = db.categories
      .filter((c: any) => c.id !== 7) // Exclude Income
      .map((cat: any) => {
        const budget = db.budgets.find((b: any) => b.category_id === cat.id)?.amount || 0;
        const actual = db.transactions
          .filter((t: any) => t.category_id === cat.id && t.date.startsWith(currentMonth))
          .reduce((sum: number, t: any) => sum + Math.abs(t.amount), 0);
        
        return {
          category: cat.name,
          actual,
          budgeted: budget,
          difference: budget - actual
        };
      });
    
    res.json(comparison);
  });

  app.get("/api/analytics/monthly-summary", (req, res) => {
    const db = getDb();
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const currentYear = new Date().getFullYear();
    
    const summary = months.map((monthName, index) => {
      const monthStr = `${currentYear}-${String(index + 1).padStart(2, '0')}`;
      const actual = db.transactions
        .filter((t: any) => t.amount < 0 && t.date.startsWith(monthStr))
        .reduce((sum: number, t: any) => sum + Math.abs(t.amount), 0);
      
      const income = db.transactions
        .filter((t: any) => t.amount > 0 && t.date.startsWith(monthStr))
        .reduce((sum: number, t: any) => sum + Math.abs(t.amount), 0);

      const budgeted = db.budgets.reduce((sum: number, b: any) => sum + b.amount, 0);

      return {
        month: monthName,
        actual,
        budgeted: index < new Date().getMonth() + 1 ? budgeted : 0, // Simplified: assume budget exists for past/current months
        difference: (index < new Date().getMonth() + 1 ? budgeted : 0) - actual
      };
    });

    res.json(summary);
  });

  app.post("/api/transactions", (req, res) => {
    const { date, description, amount, payment_method } = req.body;
    const db = getDb();
    
    let categoryName = "Miscellaneous";
    const desc = description.toLowerCase();
    
    if (desc.match(/grocery|market|food|mart|reliance/)) categoryName = "Groceries";
    else if (desc.match(/swiggy|zomato|coffee|cafe|rest|eat/)) categoryName = "Food & Dining";
    else if (desc.match(/uber|ola|fuel|petrol|metro|taxi/)) categoryName = "Transport";
    else if (desc.match(/bill|electricity|water|wifi|recharge/)) categoryName = "Utilities";
    else if (desc.match(/netflix|movie|prime|spotify/)) categoryName = "Entertainment";
    else if (desc.match(/amazon|flipkart|shopping|shoes|clothes/)) categoryName = "Shopping";
    else if (amount > 0 || desc.match(/salary|refund|interest/)) categoryName = "Income";

    const cat = db.categories.find((c: any) => c.name === categoryName) || db.categories[7];
    
    const newTx = {
      id: Date.now(),
      date,
      description,
      amount: parseFloat(amount),
      category_id: cat.id,
      payment_method
    };

    db.transactions.push(newTx);
    saveDb(db);
    res.json(newTx);
  });

  app.get("/api/analytics/category-spend", (req, res) => {
    const db = getDb();
    const result: any = {};
    
    db.transactions.forEach((t: any) => {
      if (t.amount < 0) {
        const cat = db.categories.find((c: any) => c.id === t.category_id)?.name || "Other";
        result[cat] = (result[cat] || 0) + Math.abs(t.amount);
      }
    });

    const formatted = Object.keys(result).map(key => ({ category: key, amount: result[key] }))
      .sort((a, b) => b.amount - a.amount);
    res.json(formatted);
  });

  app.get("/api/analytics/monthly-trend", (req, res) => {
    const db = getDb();
    const result: any = {};
    
    db.transactions.forEach((t: any) => {
      if (t.amount < 0) {
        const month = t.date.substring(0, 7);
        result[month] = (result[month] || 0) + Math.abs(t.amount);
      }
    });

    const formatted = Object.keys(result).map(key => ({ month: key, amount: result[key] }))
      .sort((a, b) => a.month.localeCompare(b.month));
    res.json(formatted);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
