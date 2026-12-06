import type {
  Expense,
  ExpensesResponse,
  CreateExpenseInput,
  UpdateExpenseInput,
  ExpenseResponseParams,
} from "../types";
export async function fetchExpenses(
  sheetId: string | number,
  params: ExpenseResponseParams = {},
): Promise<ExpensesResponse> {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  const queryString = searchParams.toString();
  const url = queryString
    ? `/api/sheets/${sheetId}/expenses?${queryString}`
    : `/api/sheets/${sheetId}/expenses`;
  const res = await fetch(url, {
    credentials: "include",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to fetch expenses");
  }
  return res.json();
}

export async function createExpense(
  sheetId: string | number,
  { amount, description, spentAt, categoryId }: CreateExpenseInput,
): Promise<Expense> {
  const res = await fetch(`/api/sheets/${sheetId}/expenses`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, description, spentAt, categoryId }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to create expense");
  }
  return res.json();
}

export async function updateExpense(
  id: string | number,
  { amount, description, spentAt, categoryId }: UpdateExpenseInput,
): Promise<Expense> {
  const res = await fetch(`/api/expenses/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, description, spentAt, categoryId }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to update expense");
  }
  return res.json();
}
export async function deleteExpense(id: string | number): Promise<void> {
  const res = await fetch(`/api/expenses/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to delete expense");
  }
}
