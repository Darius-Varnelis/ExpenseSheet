export interface User {
    id: string;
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
    description: string;
    spentAt: string;
    sheetId: number;
    categoryId: number | null;
    category: Category | null;
    creator: {id: string; name: string | null};
}