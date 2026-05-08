import fs from "fs";
import path from "path";
import { format, subMonths, subDays } from "date-fns";

const DB_FILE = path.join(process.cwd(), "db.json");

const categories = [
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
];

const budgets = [
  { category_id: 1, amount: 20000 },
  { category_id: 2, amount: 10000 },
  { category_id: 3, amount: 8000 },
  { category_id: 4, amount: 5000 },
  { category_id: 5, amount: 6000 },
  { category_id: 8, amount: 12000 }
];

const transactions: any[] = [];
const today = new Date();

// Monthly Salaries
for (let i = 0; i < 6; i++) {
    const date = format(subMonths(today, i), "yyyy-MM-01");
    transactions.push({
        id: Math.random(),
        date,
        description: "Monthly Salary Credits",
        amount: 80000,
        category_id: 7,
        payment_method: "Direct Deposit"
    });
}

const descriptions: {[key: number]: string[]} = {
    1: ["Monthly Rent", "Society Maintenance", "Plumbing Work"],
    2: ["Petrol Station", "Uber Premium", "Metro Recharge", "Car Service"],
    3: ["Big Bazaar Grocery", "Milk & Eggs", "Reliance Fresh", "Weekly Vegetables"],
    4: ["Hospital Checkup", "Pharmacy Store", "Insurance Premium"],
    5: ["Electricity Bill", "Water Tax", "Broadband Bill", "Gas Connection"],
    6: ["Amazon Shopping", "Flipkart Sale", "Nike Store"],
    8: ["Semester Fees", "Online Course", "Bookstore"],
    9: ["Netflix", "Cinema", "Concert Tickets"]
};

for (let i = 0; i < 180; i++) {
    const txDate = format(subDays(today, i), "yyyy-MM-dd");
    const numTransactions = Math.floor(Math.random() * 2) + 1;
    
    for (let j = 0; j < numTransactions; j++) {
        const catId = [1, 2, 3, 4, 5, 6, 8, 9][Math.floor(Math.random() * 8)];
        const descList = descriptions[catId];
        const desc = descList[Math.floor(Math.random() * descList.length)];
        const amount = -(Math.floor(Math.random() * 2000) + 500);
        
        transactions.push({
            id: Math.random(),
            date: txDate,
            description: desc,
            amount: amount,
            category_id: catId,
            payment_method: "UPI"
        });
    }
}

fs.writeFileSync(DB_FILE, JSON.stringify({ categories, transactions, budgets }, null, 2));
console.log("Seeded db.json successfully!");
