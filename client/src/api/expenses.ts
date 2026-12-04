import type { Expense, ExpensesResponse } from "../types";
export async function fetchExpenses(sheetId: string | number): Promise<ExpensesResponse>{
    const res = await fetch(`/api/sheets/${sheetId}/expenses`, {credentials: 'include'})
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch expenses');
    }
    return res.json();
}