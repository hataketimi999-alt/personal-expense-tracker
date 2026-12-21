const form = document.querySelector("#expense-form");
const descriptionInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const dateInput = document.querySelector("#date");
const categoryInput = document.querySelector("#category");
const list = document.querySelector("#expense-list");
const emptyState = document.querySelector("#empty-state");
const totalDisplay = document.querySelector("#total");
const countDisplay = document.querySelector("#count");
const clearButton = document.querySelector("#clear-all");

let expenses = JSON.parse(localStorage.getItem("expenses") || "[]");
dateInput.value = new Date().toISOString().slice(0, 10);

function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency", currency: "NGN", maximumFractionDigits: 2
  }).format(value);
}

function renderExpenses() {
  list.innerHTML = "";
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  totalDisplay.textContent = formatMoney(total);
  countDisplay.textContent = String(expenses.length);
  emptyState.hidden = expenses.length > 0;

  [...expenses].reverse().forEach((expense) => {
    const item = document.createElement("li");
    item.className = "expense";

    const details = document.createElement("div");
    const title = document.createElement("div");
    title.className = "expense-title";
    title.textContent = expense.description;

    const meta = document.createElement("div");
    meta.className = "expense-meta";
    meta.textContent = `${expense.category} · ${expense.date}`;
    details.append(title, meta);

    const right = document.createElement("div");
    right.className = "expense-right";
    const amount = document.createElement("div");
    amount.className = "expense-amount";
    amount.textContent = formatMoney(expense.amount);

    const remove = document.createElement("button");
    remove.className = "delete";
    remove.type = "button";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete ${expense.description}`);
    remove.addEventListener("click", () => {
      expenses = expenses.filter((entry) => entry.id !== expense.id);
      saveExpenses();
      renderExpenses();
    });

    right.append(amount, remove);
    item.append(details, right);
    list.append(item);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  if (!description || !Number.isFinite(amount) || amount <= 0 || !dateInput.value) return;

  expenses.push({
    id: crypto.randomUUID(),
    description,
    amount,
    date: dateInput.value,
    category: categoryInput.value
  });

  saveExpenses();
  renderExpenses();
  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  descriptionInput.focus();
});

clearButton.addEventListener("click", () => {
  if (expenses.length === 0) return;
  if (window.confirm("Delete all saved expenses?")) {
    expenses = [];
    saveExpenses();
    renderExpenses();
  }
});

renderExpenses();
