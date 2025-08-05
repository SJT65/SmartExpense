// Select DOM elements
const form = document.getElementById("transaction-form");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const dateInput = document.getElementById("date");
const detailsInput = document.getElementById("details");
const transactionList = document.getElementById("transaction-list");

const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const balanceEl = document.getElementById("balance");

// Load transactions
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Render all on load
window.addEventListener("DOMContentLoaded", () => {
  renderAll();
});

// Form submit
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const amount = parseFloat(amountInput.value);
  const type = typeInput.value;
  const date = dateInput.value;
  const details = detailsInput.value.trim();

  if (isNaN(amount) || !date || !details) {
    alert("Please fill all fields correctly.");
    return;
  }

  const transaction = {
    id: Date.now(),
    amount,
    type,
    date,
    details,
  };

  transactions.push(transaction);
  saveToLocalStorage();
  renderAll();
  form.reset();
});

function saveToLocalStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function renderAll() {
  transactionList.innerHTML = "";
  transactions.forEach(addTransactionToDOM);
  updateSummary();
  updateChart();
}

function addTransactionToDOM(transaction) {
  const li = document.createElement("li");

  const sign = transaction.type === "income" ? "+" : "-";
  const color = transaction.type === "income" ? "green" : "red";

  li.innerHTML = `
    <div class="transaction-details">
      <div><strong>${transaction.date}</strong></div>
      <div style="color:${color}" class="transaction-amount">
        ${sign}₹${transaction.amount.toFixed(2)}
      </div>
      <div>${transaction.details}</div>
    </div>
    <button class="delete-btn" onclick="deleteTransaction(${
      transaction.id
    })">Delete</button>
  `;

  transactionList.prepend(li);
}

function deleteTransaction(id) {
  if (confirm("Delete this transaction?")) {
    transactions = transactions.filter((t) => t.id !== id);
    saveToLocalStorage();
    renderAll();
  }
}

function updateSummary() {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;

  totalIncomeEl.textContent = income.toFixed(2);
  totalExpenseEl.textContent = expense.toFixed(2);
  balanceEl.textContent = balance.toFixed(2);
}

// Chart
let chart;

function updateChart() {
  const ctx = document.getElementById("expenseChart").getContext("2d");

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: ["Expenses", "Remaining"],
      datasets: [
        {
          data: [totalExpense, Math.max(0, totalIncome - totalExpense)],
          backgroundColor: ["#e53935", "#43a047"],
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "right",
        },
        title: {
          display: true,
          text: "Expense Overview",
        },
      },
    },
  });
}
