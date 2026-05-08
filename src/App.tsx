/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  PlusCircle, 
  List, 
  Download, 
  Upload, 
  TrendingDown, 
  TrendingUp, 
  Wallet,
  Calendar,
  Search,
  Filter,
  Mic,
  MicOff,
  Loader2,
  LogOut,
  User as UserIcon,
  MessageSquare
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell 
} from "recharts";
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import Papa from "papaparse";
import { processVoiceCommand } from "./lib/gemini";

// --- Types ---
interface User {
  email: string;
  isDemo?: boolean;
}

interface Transaction {
  id: number;
  date: string;
  description: string;
  amount: number;
  category_id: number;
  category_name: string;
  category_color: string;
  payment_method: string;
}

interface CategorySpend {
  category: string;
  amount: number;
}

interface MonthlyTrend {
  month: string;
  amount: number;
}

// --- Components ---

const StatCard = ({ title, value, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
    <div>
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

const VoiceAssistant = ({ onActionComplete }: { onActionComplete: () => void }) => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [aiResponse, setAiResponse] = useState("");

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript("");
      setAiResponse("");
    };

    recognition.onresult = async (event: any) => {
      const command = event.results[0][0].transcript;
      setTranscript(command);
      setIsProcessing(true);
      
      try {
        const result = await processVoiceCommand(command);
        if (result.type === 'action' && result.action === 'addTransaction' && result.args) {
          const args = result.args as any;
          const res = await fetch("/api/transactions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(args)
          });
          if (res.ok) {
            setAiResponse(`Done! I've added your ${args.description} for ₹${Math.abs(Number(args.amount))}.`);
            onActionComplete();
          }
        } else {
          setAiResponse(result.text || "I processed that, but no action was taken.");
        }
      } catch (err) {
        setAiResponse("I encountered an error processing your command.");
      } finally {
        setIsProcessing(false);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-4">
      {(transcript || aiResponse || isListening || isProcessing) && (
        <div className="bg-white p-4 rounded-2xl shadow-2xl border border-slate-100 max-w-xs animate-in slide-in-from-bottom-4">
          {transcript && (
            <div className="mb-2">
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">You said:</p>
              <p className="text-sm font-medium text-slate-700 italic">"{transcript}"</p>
            </div>
          )}
          {isProcessing && (
            <div className="flex items-center gap-2 text-indigo-600">
              <Loader2 className="animate-spin" size={16} />
              <span className="text-xs font-semibold">Analyzing...</span>
            </div>
          )}
          {aiResponse && (
            <div>
              <p className="text-[10px] uppercase font-bold text-indigo-400 mb-1">Assistant:</p>
              <p className="text-sm font-semibold text-slate-900">{aiResponse}</p>
            </div>
          )}
          {isListening && !transcript && (
            <div className="flex items-center gap-2 text-rose-500">
              <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
              <span className="text-xs font-bold uppercase">Listening...</span>
            </div>
          )}
        </div>
      )}
      <button 
        id="voice-assistant-btn"
        onClick={startListening}
        disabled={isListening || isProcessing}
        className={`p-4 rounded-full shadow-2xl transition-all active:scale-95 flex items-center justify-center ${isListening ? 'bg-rose-500 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-700'} text-white`}
      >
        {isListening ? <MicOff size={24} /> : <Mic size={24} />}
      </button>
    </div>
  );
};

const LoginScreen = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock login
    if (email) {
      onLogin({ email });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-xl border border-slate-100">
        <div className="flex flex-col items-center gap-4 mb-8">
          <div className="bg-indigo-600 p-4 rounded-2xl shadow-lg shadow-indigo-200">
            <Wallet className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 leading-tight text-center">D. karthik's<br/>FinTrack.io</h1>
          <p className="text-slate-500 text-center">Your personal finance companion. Sign in to start tracking.</p>
        </div>

        <form id="login-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-600">Email Address</label>
            <input 
              id="login-email"
              type="email" 
              placeholder="name@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-600">Password</label>
            <input 
              id="login-password"
              type="password" 
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
          <button 
            id="login-submit-btn"
            type="submit" 
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold mt-4 shadow-lg shadow-indigo-100 transition-all active:scale-[0.98]"
          >
            Sign In
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-100 flex flex-col gap-4">
          <button 
            id="login-demo-btn"
            onClick={() => onLogin({ email: "demo@fintrack.io", isDemo: true })}
            className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl font-bold transition-all border border-slate-200"
          >
            Continue with Demo Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<"dashboard" | "transactions">("dashboard");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [monthlySummary, setMonthlySummary] = useState<any[]>([]);
  const [budgetComparison, setBudgetComparison] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTx, setNewTx] = useState({ date: format(new Date(), 'yyyy-MM-dd'), description: '', amount: '', payment_method: 'UPI' });

  const fetchData = async () => {
    try {
      const [txRes, summaryRes, compRes] = await Promise.all([
        fetch("/api/transactions"),
        fetch("/api/analytics/monthly-summary"),
        fetch("/api/analytics/budget-comparison")
      ]);
      const [txs, summary, comp] = await Promise.all([txRes.json(), summaryRes.json(), compRes.json()]);
      setTransactions(txs);
      setMonthlySummary(summary);
      setBudgetComparison(comp);
    } catch (err) {
      console.error("Failed to fetch data", err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newTx, amount: parseFloat(newTx.amount) })
      });
      if (res.ok) {
        setIsModalOpen(false);
        setNewTx({ date: format(new Date(), 'yyyy-MM-dd'), description: '', amount: '', payment_method: 'UPI' });
        fetchData();
      }
    } catch (err) {
      console.error("Failed to add transaction", err);
    }
  };

  const handleCSVImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const data = results.data as any[];
        for (const row of data) {
          await fetch("/api/transactions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              date: row.Date || row.date,
              description: row.Description || row.description,
              amount: parseFloat(row.Amount || row.amount),
              payment_method: "CSV Import"
            })
          });
        }
        fetchData();
      }
    });
  };

  const COLORS = ['#4285f4', '#ea4335', '#fbbc05', '#34a853', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

  if (!user) {
    return <LoginScreen onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex text-slate-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0 shadow-sm">
        <div className="p-6 flex items-center gap-2 border-b border-slate-100">
          <div className="bg-[#00796b] p-1.5 rounded-md">
            <Wallet className="text-white" size={20} />
          </div>
          <span className="text-lg font-bold text-[#004d40]">D. karthik | FinTrack.io</span>
        </div>

        <nav className="p-4 flex flex-col gap-1">
          <button 
            onClick={() => setView("dashboard")}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${view === 'dashboard' ? 'bg-[#e0f2f1] text-[#00796b]' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button 
            onClick={() => setView("transactions")}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${view === 'transactions' ? 'bg-[#e0f2f1] text-[#00796b]' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <List size={18} /> Transactions
          </button>
        </nav>
        
        <div className="mt-auto p-4 border-t border-slate-100 flex flex-col gap-2">
          <label className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 cursor-pointer transition-all">
            <Upload size={18} /> 
            <span>Import CSV</span>
            <input type="file" className="hidden" accept=".csv" onChange={handleCSVImport} />
          </label>
          <button 
            onClick={() => setUser(null)}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-rose-600 hover:bg-rose-50 transition-all font-medium"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto">
          
          <header className="flex justify-between items-end mb-8">
            <div>
              <h1 className="text-2xl font-bold text-[#37474f]">D. karthik's Expense Tracker</h1>
              <div className="flex items-center gap-2 text-slate-500 mt-1">
                <UserIcon size={14} />
                <span className="text-xs font-semibold">{user.email}</span>
                {user.isDemo && <span className="bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase">Demo</span>}
              </div>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-[#00796b] hover:bg-[#00695c] text-white px-6 py-2 rounded shadow-sm font-medium transition-all"
            >
              Add New Record
            </button>
          </header>

          {view === "dashboard" ? (
            <div className="space-y-8">
              {/* ROW 1: Table and Charts */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                
                {/* Monthly Summary Table */}
                <div className="xl:col-span-4 bg-white border border-slate-200 rounded shadow-sm overflow-hidden min-h-[400px]">
                  <div className="bg-[#00a896] text-white p-3 font-bold text-center border-b border-slate-200">
                    Monthly Actual vs Budgeted Comparison
                  </div>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-[#e0f2f1] text-[#004d40] border-b border-slate-200">
                        <th className="p-2 border-r border-slate-200 text-left">Month</th>
                        <th className="p-2 border-r border-slate-200 text-right">Actual</th>
                        <th className="p-2 border-r border-slate-200 text-right">Budgeted</th>
                        <th className="p-2 text-right">Difference</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {monthlySummary.map((row) => (
                        <tr key={row.month} className="hover:bg-slate-50">
                          <td className="p-2 border-r border-slate-200 font-medium">{row.month}</td>
                          <td className="p-2 border-r border-slate-200 text-right">{row.actual.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                          <td className="p-2 border-r border-slate-200 text-right">{row.budgeted.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                          <td className={`p-2 text-right font-semibold ${row.difference < 0 ? 'text-rose-600' : 'text-teal-600'}`}>
                            {row.difference.toLocaleString(undefined, {minimumFractionDigits: 2})}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#00a896] text-white font-bold">
                        <td className="p-2 border-r border-slate-200">Total</td>
                        <td className="p-2 border-r border-slate-200 text-right">
                          {monthlySummary.reduce((s, r) => s + r.actual, 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                        </td>
                        <td className="p-2 border-r border-slate-200 text-right">
                          {monthlySummary.reduce((s, r) => s + r.budgeted, 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                        </td>
                        <td className="p-2 text-right">
                          {monthlySummary.reduce((s, r) => s + r.difference, 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Contribution Pie Chart */}
                <div className="xl:col-span-3 bg-white border border-slate-200 rounded shadow-sm p-4 min-h-[400px]">
                  <h3 className="text-slate-500 font-medium text-sm mb-4 text-center">Monthly Actual Contribution</h3>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={monthlySummary.filter(m => m.actual > 0)}
                          dataKey="actual"
                          nameKey="month"
                          cx="50%" cy="50%"
                          outerRadius={80}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                        >
                          {monthlySummary.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Monthly Comparison Bar Chart */}
                <div className="xl:col-span-5 bg-white border border-slate-200 rounded shadow-sm p-4 min-h-[400px]">
                   <h3 className="text-slate-500 font-medium text-sm mb-4 text-center">Monthly Actual, Budgeted and Difference</h3>
                   <div className="h-[300px]">
                     <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={monthlySummary}>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ecf0f1" />
                         <XAxis dataKey="month" fontSize={10} axisLine={false} tickLine={false} />
                         <YAxis fontSize={10} axisLine={false} tickLine={false} />
                         <Tooltip />
                         <Bar dataKey="actual" fill="#4285f4" radius={[2, 2, 0, 0]} />
                         <Bar dataKey="budgeted" fill="#ea4335" radius={[2, 2, 0, 0]} />
                         <Bar dataKey="difference" fill="#fbbc05" radius={[2, 2, 0, 0]} />
                       </BarChart>
                     </ResponsiveContainer>
                   </div>
                </div>
              </div>

              {/* ROW 2: Category Comparison (Wide Chart) */}
              <div className="bg-white border border-slate-200 rounded shadow-sm p-8 min-h-[500px]">
                <h3 className="text-slate-500 font-medium mb-8">Top Categories Budget vs Actual Comparison</h3>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={budgetComparison}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ecf0f1" />
                      <XAxis dataKey="category" fontSize={10} axisLine={false} tickLine={false} />
                      <YAxis fontSize={10} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="actual" name="Total Actual" fill="#4285f4" radius={[2, 2, 0, 0]} barSize={40} />
                      <Bar dataKey="budgeted" name="Total Budgeted" fill="#ea4335" radius={[2, 2, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-white rounded border border-slate-200 shadow-sm overflow-hidden">
               {/* Transaction table stays similar but with spreadsheet styling */}
               <table className="w-full text-left">
                <thead className="bg-[#e0f2f1] text-[#004d40]">
                  <tr className="text-xs font-bold uppercase tracking-wider">
                    <th className="px-6 py-3 border-b border-slate-200">Date</th>
                    <th className="px-6 py-3 border-b border-slate-200">Description</th>
                    <th className="px-6 py-3 border-b border-slate-200">Category</th>
                    <th className="px-6 py-3 border-b border-slate-200">Method</th>
                    <th className="px-6 py-3 border-b border-slate-200 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 italic">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-3 text-sm text-slate-500">
                        {format(parseISO(tx.date), "MMM dd, yyyy")}
                      </td>
                      <td className="px-6 py-3 text-sm font-medium text-slate-900 capitalize">
                        {tx.description}
                      </td>
                      <td className="px-6 py-3">
                        <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold border border-slate-200">
                          {tx.category_name}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-xs text-slate-400 font-mono">
                        {tx.payment_method}
                      </td>
                      <td className={`px-6 py-3 text-right font-bold text-sm ${tx.amount > 0 ? "text-[#388e3c]" : "text-[#d32f2f]"}`}>
                        {tx.amount > 0 ? `+₹${tx.amount.toLocaleString()}` : `-₹${Math.abs(tx.amount).toLocaleString()}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Manual Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold mb-6">Add New Transaction</h3>
            <form onSubmit={handleAddTransaction} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-600">Date</label>
                <input 
                  type="date" 
                  required
                  value={newTx.date}
                  onChange={(e) => setNewTx({...newTx, date: e.target.value})}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-600">Description</label>
                <input 
                  placeholder="e.g. Starbucks Coffee" 
                  required
                  value={newTx.description}
                  onChange={(e) => setNewTx({...newTx, description: e.target.value})}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-600">Amount</label>
                  <input 
                    type="number" 
                    placeholder="Amount (use -ve for expense)" 
                    required
                    value={newTx.amount}
                    onChange={(e) => setNewTx({...newTx, amount: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-600">Method</label>
                  <select 
                    value={newTx.payment_method}
                    onChange={(e) => setNewTx({...newTx, payment_method: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option>UPI</option>
                    <option>Cash</option>
                    <option>Card</option>
                    <option>Net Banking</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 active:scale-95 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-3 rounded-xl font-semibold bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all"
                >
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <VoiceAssistant onActionComplete={fetchData} />
    </div>
  );
}
