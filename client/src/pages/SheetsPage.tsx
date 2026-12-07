import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import {
  fetchSheets,
  createSheet,
  updateSheet,
  deleteSheet,
} from "../api/sheets";
import type { Sheet } from "../types";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";

export function SheetsPage() {
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [editingSheet, setEditingSheet] = useState<Sheet | null>(null);
  const [editName, setEditName] = useState<string>("");
  const [editError, setEditError] = useState<string | null>(null);

  const [deletingSheet, setDeletingSheet] = useState<Sheet | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSheets() {
      try {
        const sheets = await fetchSheets();
        setSheets(sheets);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    }

    loadSheets();
  }, []);

  useEffect(() => {
    if (!editingSheet) {
      return;
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        setEditingSheet(null);
        setEditError("");
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [editingSheet, submitting]);

  async function handleCreateSheet(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) {
      setFormError("Sheet name is required");
      return;
    }
    try {
      setSubmitting(true);
      setFormError("");
      await createSheet(name.trim());
      const sheets = await fetchSheets();
      setSheets(sheets);
      setName("");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdateSheet(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editName.trim()) {
      setEditError("Sheet name is required");
      return;
    }
    if (!editingSheet) {
      setEditError("Unable to access sheet");
      return;
    }
    try {
      setSubmitting(true);
      setEditError("");
      await updateSheet(editingSheet.id, editName.trim());
      const sheets = await fetchSheets();
      setSheets(sheets);
      setEditName("");
      setEditingSheet(null);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Failed to rename");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteSheet() {
    if (!deletingSheet) {
      setDeleteError("Unable to delete sheet");
      return;
    }
    try {
      setSubmitting(true);
      await deleteSheet(deletingSheet.id);
      const sheets = await fetchSheets();
      setSheets(sheets);
      setDeletingSheet(null);
      setDeleteError("");
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-white p-8 pt-0">
      <div className="max-w-5xl mx-auto">
        <header className="text-5xl font-extrabold text-white flex place-content-between gap-2  font-sans pb-6 italic">
          <h1 className="translate-y-5">DB Expense Sheet</h1>
          <img
            src="/icon.png"
            className="self-end h-10 w-10 rounded-sm translate-y-5"
          />
        </header>
        {loading && <p>Loading sheets...</p>}
        {error && (
          <div className="text-red-400 bg-red-950/50 p-4 rounded-sm font-sans">
            {error}
          </div>
        )}
        {!loading && !error && sheets.length === 0 && <p>No sheets yet</p>}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-1">
          {sheets.map((sheet) => (
            <div
              key={sheet.id}
              className="relative transition   duration-200 hover:scale-101 active:scale-99 "
            >
              <Link
                to={`/sheets/${sheet.id}`}
                className="block transition hover:bg-purple-500/50 hover:border-purple-900 bg-slate-800/50 p-10 rounded-sm border border-slate-700 "
              >
                <div className="flex justify-center text-3xl">{sheet.name}</div>
                <div className="right-2 bottom-1 absolute flex flex-col items-end text-xs md:text-sm leading-tight">
                  <p className="text-gray-500">
                    Updated{" "}
                    {new Date(sheet.updatedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  {sheet.owner.name && (
                    <p className="text-gray-500">{sheet.owner.name}</p>
                  )}
                  <p className="text-gray-400">{sheet.owner.email}</p>
                </div>
                <div className="absolute left-2 md:text-base text-xs top-1">
                  <p>
                    Categories included:{" "}
                    {
                      /* Categories preview or count: sheet.categories.length */ sheet
                        .categories.length
                    }
                  </p>
                </div>
              </Link>
              <Button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setEditingSheet(sheet);
                  setEditName(sheet.name);
                }}
                size="sm"
                variant="icon"
                className="absolute top-3 right-3 "
              >
                ✎
              </Button>
              <Button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDeletingSheet(sheet);
                }}
                size="sm"
                variant="icon"
                className="text-red-400! transition-color border-red-400! hover:bg-red-900! absolute top-3 right-13 "
              >
                🗑
              </Button>
            </div>
          ))}
        </div>
      </div>
      <form className="flex flex-col items-center" onSubmit={handleCreateSheet}>
        <div className="flex gap-2">
          <input
            type="text"
            className="bg-slate-800/50 rounded-sm p-1 pl-2 mt-2 "
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New sheet name..."
          />
          <Button
            type="submit"
            size="sm"
            variant="secondary"
            className="p-1 pl-2 mt-2 pr-2"
            disabled={submitting}
          >
            Create sheet
          </Button>
        </div>
        {formError && <p className="text-red-400 text-sm mt-1">{formError}</p>}
      </form>
      {editingSheet && (
        <div
          className={`animate-fade-in fixed inset-0  backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-opacity ${submitting ? "pointer-events-none" : ""}`}
        >
          <div
            className={`relative bg-gray-900 border backdrop-blur-xl  border-slate-700 rounded-sm p-6 max-w-md   `}
          >
            {submitting && (
              <div className=" absolute align-items inset-0 bg-black/70 backdrop-blur-xl rounded-sm border-black flex justify-center items-center z-5">
                <p className=""> Submitting</p>
              </div>
            )}
            <form
              className="flex flex-wrap justify-center items-center gap-2 "
              onSubmit={handleUpdateSheet}
            >
              <input
                disabled={submitting}
                className="  bg-slate-800 rounded-sm p-1 pl-2 mt-2"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Enter new name"
              />
              <Button disabled={submitting} className=" " type="submit">
                Submit
              </Button>
              <Button
                disabled={submitting}
                className=" "
                type="button"
                onClick={() => {
                  setEditingSheet(null);
                  setEditError("");
                }}
              >
                Cancel
              </Button>
            </form>
            {editError && (
              <div>
                {" "}
                <p className="text-red-400">{editError}</p>
              </div>
            )}
          </div>
        </div>
      )}
      {deletingSheet && (
        <div
          className={`animate-fade-in fixed inset-0  backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-opacity ${submitting ? "pointer-events-none" : ""}`}
        >
          <div
            className={`bg-gray-900 flex flex-wrap gap-2 justify-center border backdrop-blur-xl min-h-30 border-slate-700 rounded-sm p-6 max-w-md w-full  `}
          >
            <p className="flex justify-center">
              Are you sure you want to delete this sheet?
            </p>
            <Button
              disabled={submitting}
              onClick={handleDeleteSheet}
              className="text-red-400!"
            >
              Delete
            </Button>
            <Button
              disabled={submitting}
              onClick={() => {
                setDeletingSheet(null);
                setDeleteError("");
              }}
            >
              Cancel
            </Button>
          </div>
          {deleteError && (
            <p className="text-red-400 text-sm w-full text-center">
              {deleteError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
