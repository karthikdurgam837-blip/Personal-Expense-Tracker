# 💸 D. karthik's Personal Expense Tracker & Data Visualization

A professional, full-stack personal finance management application developed for D. karthik. This project demonstrates data engineering, visualization, and full-stack development skills.

---

## 1️⃣ Project Explanation
### 💡 Simple Explanation
Think of this as a "Digital Passbook" that automatically organizes your spends. Instead of manually writing down every expense in a notebook, you record them here. The app then shows you beautiful charts (like "How much did I spend on Chai this month?") and helps you save money.

### ⚙️ Technical Explanation
This is a **Full-Stack Data Analytics Application**. It follows a structured pipeline:
1.  **Ingestion**: Manual entry or CSV bulk upload.
2.  **Processing**: Automated rule-based categorization using string matching.
3.  **Storage**: Relational data modeling in SQLite for ACID compliance.
4.  **Analytics**: SQL aggregation for category-wise and temporal trend analysis.
5.  **Visualization**: Dynamic dashboards built with React and Recharts.

---

## 2️⃣ Tech Stack
-   **Frontend**: React.js (Vite), Tailwind CSS, Recharts, Lucide Icons.
-   **Backend**: Node.js (Express), SQLite3.
-   **Data Handling**: Pandas-like processing using JavaScript (filtering, mapping, reducing), PapaParse (CSV).

---

## 3️⃣ Project Architecture
```text
[ User Interface ] <---> [ Express API ] <---> [ SQLite DB ]
      ^                        |                   |
      |                 [ Categorization ]         |
      |                      [ Logic ]             |
      +------------------------+-------------------+
```

### Data Flow
1.  User enters data or uploads a CSV.
2.  The Backend runs a **Categorization Rule Engine** (matches keywords like "Uber" to "Transport").
3.  Data is stored in the `transactions` table.
4.  Frontend requests `GET /api/analytics` and receives pre-aggregated JSON.
5.  Charts render spend patterns in real-time.

---

## 4️⃣ Implementation Plan
-   **Phase 1**: Database schema design (Normalization).
-   **Phase 2**: Backend API development (CRUD).
-   **Phase 3**: Automated Categorization Rules implementation.
-   **Phase 4**: Frontend Dashboard & Visualization setup.
-   **Phase 5**: CSV Import/Export functionality.

---

## 5️⃣ Folder Structure
```text
Personal-Expense-Tracker/
├── server.ts         # Express Backend & API
├── expenses.db       # SQLite Database (Auto-generated)
├── seed.ts           # Synthetic data generator
├── src/
│   ├── App.tsx       # Main Dashboard & UI
│   ├── index.css     # Global Styles (Tailwind)
│   └── main.tsx      # Entry Point
├── data/             # Sample CSVs for testing
├── package.json      # Dependencies
└── README.md         # Project Documentation
```

---

## 6️⃣ Installation Guide
1.  **Dependencies**:
    ```bash
    npm install
    ```
2.  **Seed Data** (Optional but recommended):
    ```bash
    npx tsx seed.ts
    ```
3.  **Run Server**:
    ```bash
    npm run dev
    ```

---

## 7️⃣ Interview Preparation
### Q1: Explain your project.
"I built a full-stack personal finance tracker that automates the boring parts of money management. It features a rule-based categorization engine that sorts transactions automatically and a dashboard that visualizes spending trends using Recharts. It uses SQLite for persistent storage, making it a robust alternative to simple CSV-based scripts."

### Q2: What was the biggest challenge?
"Handling state transitions and ensuring data integrity between the frontend and a relational database. I implemented an Express middleware to handle SQLite operations and used React Hooks to keep the UI in sync with the database."

### Q3: How does the auto-categorization work?
"I used a keyword-matching algorithm on the backend. When a transaction is saved, the description is scanned for specific regex patterns (e.g., 'Uber' or 'Swiggy') and mapped to the appropriate category ID before being stored."

---

## 8️⃣ Screenshots
-   **Dashboard**: Visualize spend vs income.
-   **Transactions**: Tabular view of all records.
-   **CSV Import**: Bulk data upload simulation.
