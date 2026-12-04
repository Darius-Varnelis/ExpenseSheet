import { useState, useEffect } from "react";
import type { SubmitEvent } from 'react';
import { fetchSheets, createSheet } from "../api/sheets";
import type { Sheet } from "../types";
import { Link } from 'react-router-dom';




export function SheetsPage(){

    const [sheets, setSheets] = useState<Sheet[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [name, setName] = useState<string>('');
    const [submitting, setSubmitting] = useState<boolean>(false);
    const [formError, setFormError] = useState<string | null>(null);
    useEffect(() => {
    async function loadSheets() {
        try {
        const sheets = await fetchSheets();
        setSheets(sheets);
        } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load');
        } finally {
        setLoading(false);
        }
    }

    loadSheets();
    }, []);

    async function handleCreateSheet(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if(!name.trim()){
            setFormError('Sheet name is required');
            return;
        }
        try {
        setSubmitting(true);
        setFormError('');
        await createSheet(name.trim());
        const sheets = await fetchSheets();
        setSheets(sheets);
        setName('');
        } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load');
        } finally {
        setSubmitting(false);
        }
    }

    return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
        <div className="max-w-5xl mx-auto">

        <header className="text-5xl font-extrabold text-white flex justify-center font-sans pb-6 italic">
        <h1>Expense Sheet</h1>
        </header>
        {loading && <p>Loading sheets...</p>}
        {error && <div className="text-red-400 bg-red-950/50 p-4 rounded font-sans">{error}</div>}
        {!loading && !error && sheets.length === 0 && (
            <p>No sheets yet...</p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-1">
            {sheets.map((sheet) => (
            <Link key={sheet.id} to={`/sheets/${sheet.id}`} className="relative bg-slate-800/50 p-10 rounded-sm border border-slate-700 transition hover:bg-purple-500/50 hover:border-purple-900  ">
                <div className="flex justify-center text-3xl">{sheet.name}</div>
                {sheet.name && <div className="right-2 bottom-6 absolute text-gray-500">{sheet.owner.name/* Owner info: sheet.owner.name || sheet.owner.email */}</div>}<div  className="right-2 bottom-1 absolute text-gray-400"> <p> {sheet.owner.email}</p></div>
                <div className="absolute left-2 bottom-1"><p>Categories included: {/* Categories preview or count: sheet.categories.length */sheet.categories.length}</p></div>
            </Link>
            ))}
            </div>
        </div>
        <form className="flex justify-center" onSubmit={handleCreateSheet}>
          <input type="text" className="bg-slate-800/50 rounded-sm p-1 pl-2 mt-2" value={name} onChange={(e) => setName(e.target.value)} placeholder="New sheet name..." /> 
          <button type="submit" className="cursor-pointer p-1 pl-2 mt-2" disabled={submitting}>Create sheet</button> 
          {formError && <p >{formError}</p>}
        </form>
    </div>
    )
}