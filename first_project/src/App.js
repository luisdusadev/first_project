import './App.css';
import { supabase } from './supabaseClient';
import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';

function App() {

// --- State ---
  const [expenses, setExpenses] = useState([]);
  const [newExpense, setNewExpense] = useState({
    date: '',
    category: '',
    amount: ''
  });

// --- Fetch data from Supabase ---
  useEffect(() => {
  const fetchExpenses = async () => {
      const { data, error } = await supabase.from('expenses').select('*');
      if (error) console.log('Supabase fetch:', data, error);
      else setExpenses(data);
    };
    fetchExpenses();
  }, []);
 
// --- Add new expense manually ---
const addExpense = async () => {
  if (!newExpense.date || !newExpense.category || !newExpense.amount) {
    alert('Please fill all fields!');
    return;
  }

  const { error } = await supabase.from('expenses').insert([
    {
      date: newExpense.date,
      category: newExpense.category,
      amount: parseFloat(newExpense.amount)
    }
  ]);

  if (error) {
    console.error('Insert error:', error);
    alert('Error inserting expense');
  } else {
    // Refetch all rows
    const { data, error } = await supabase.from('expenses').select('*');
    if (!error) setExpenses(data);
    setNewExpense({ date: '', category: '', amount: '' });
  }
}; 

  // --- Excel/CSV upload ---
  function excelDateToJSDate(serial) {
  // Excel counts days from 1900-01-01
  const excelEpoch = new Date(1900, 0, 1);
  const jsDate = new Date(excelEpoch.getTime() + (serial - 2) * 86400000); 
  return jsDate.toISOString().split("T")[0]; // "YYYY-MM-DD"
}

const handleFileUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (evt) => {
    const data = new Uint8Array(evt.target.result);
    const workbook = XLSX.read(data, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    const formattedData = jsonData.map(row => {
      const rawDate = row.date || row.Date;
      const rawAmount = row.amount || row.Amount;

      return {
        date: typeof rawDate === "number" ? excelDateToJSDate(rawDate) : rawDate,
        category: row.category || row.Category,
        amount: Number(rawAmount)
      };
    });

    const { data: inserted, error } = await supabase
      .from("expenses")
      .insert(formattedData);

    if (error) {
      console.error("Insert error:", error);
    } else {
      console.log("✅ Data inserted:", inserted);
    }
  };
  reader.readAsArrayBuffer(file);
};

  // --- Render UI ---

  return (
    <div style={{ padding: 20 }}>
      <h1>Expense Tracker</h1>

      {/* Manual form */}
      <div style={{ marginBottom: 20 }}>
        <input
          type="date"
          value={newExpense.date}
          onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
        />
        <input
          type="text"
          placeholder="Category"
          value={newExpense.category}
          onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
        />
        <input
          type="number"
          placeholder="Amount"
          value={newExpense.amount}
          onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
        />
        <button onClick={addExpense}>Add Expense</button>
      </div>

      {/* Excel/CSV upload */}
      <div style={{ marginBottom: 20 }}>
        <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} />
      </div>

      {/* Display table */}
      <table border="1" cellPadding="5" cellSpacing="0">
        <thead>
          <tr>
            <th>ID</th>
            <th>Date</th>
            <th>Category</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((item) => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.date}</td>
              <td>{item.category}</td>
              <td>{item.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


export default App;
