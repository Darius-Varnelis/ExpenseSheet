import type { Sheet } from '../types';

export async function fetchSheets(): Promise<Sheet[]> {
    const res = await fetch('/api/sheets');
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch sheets');
    }
    return res.json();
}

export async function fetchSheetsById(id: string | number): Promise<Sheet>{
    const res = await fetch(`/api/sheets/${id}`);
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch sheet');
    }
    return res.json();
}