export interface User {
  id: string;
  image?: string | null;
  name: string | null;
  email: string;
}

export interface Category {
  id: number;
  name: string;
  color: string;
  sheetId: number;
}

export interface Sheet {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  owner: User;
  categories: Category[];
}

export interface ExpensesResponse {
  data: Expense[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface Expense {
  id: number;
  amount: number;
  description: string | null;
  spentAt: string;
  sheetId: number;
  categoryId: number | null;
  category: Category | null;
  creator: { id: string; name: string | null };
}

export interface CreateExpenseInput {
  amount: number;
  description?: string;
  spentAt?: string;
  categoryId?: number;
}

export interface CreateCategoryInput {
  name: string;
  color?: string;
}

export interface UpdateExpenseInput {
  amount?: number;
  description?: string;
  spentAt?: string;
  categoryId?: number | null;
}

export interface ExpenseResponseParams {
  page?: number;
  limit?: number;
  categoryId?: number;
  search?: string;
  sortBy?: "spentAt" | "amount" | "createdAt";
  sortOrder?: "asc" | "desc";
}
