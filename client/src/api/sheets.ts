import type { Sheet } from '../types';

export async function fetchSheets(): Promise<Sheet[]> {
    const res = await fetch('/api/sheets', {credentials: 'include'});
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch sheets');
    }
    return res.json();
}

export async function fetchSheetsById(id: string | number): Promise<Sheet>{
    const res = await fetch(`/api/sheets/${id}`, {credentials: 'include'});
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch sheet');
    }
    return res.json();
}
export async function createSheet(name: string): Promise<Sheet>{
    const res = await fetch('/api/sheets', {
        method: 'POST',
        credentials: 'include',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name})
    })
    if (!res.ok){
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create sheet')
    }
    return res.json();
}
export async function updateSheet(id: string | number, name: string): Promise<Sheet>{
    const res = await fetch(`/api/sheets/${id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name})
    })
    if (!res.ok){
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to update sheet')
    }
    return res.json();
}

export async function deleteSheet(id: string | number): Promise<void>{
        const res = await fetch(`/api/sheets/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {'Content-Type': 'application/json'},
    })
    if (!res.ok){
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to delete sheet')
    }
}
