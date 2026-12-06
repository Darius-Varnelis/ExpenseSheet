import type { Category, CreateCategoryInput } from "../types";

export async function fetchCategories(sheetId: string | number): Promise <Category[]>{
    const res = await fetch(`/api/sheets/${sheetId}/categories`, {credentials: 'include'});
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch categories');
    }
    return res.json();
}

export async function createCategory(sheetId: string | number, {name, color}:CreateCategoryInput): Promise<Category>{
    const res = await fetch(
        `/api/sheets/${sheetId}/categories`,{
        method: 'POST',
        credentials: 'include',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name, color})    
    })
    if (!res.ok){
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create category')
    }
    return res.json();
}

export async function updateCategory(id: string | number, {name, color}:Partial<CreateCategoryInput>): Promise<Category>{
    const res = await fetch(
        `/api/categories/${id}`,{
        method: 'PUT',
        credentials: 'include',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name, color})    
    })
    if (!res.ok){
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to update category')
    }
    return res.json();
}
export async function deleteCategory(id: string | number): Promise<void>{
    const res = await fetch(
        `/api/categories/${id}`,{
        method: 'DELETE',
        credentials: 'include',    
    })
    if (!res.ok){
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to delete category')
    }
}
