import { useParams, Link } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import type { SubmitEvent } from "react";
import type { Sheet, Expense, Category } from "../types";
import { fetchSheetsById } from "../api/sheets";
import {
  fetchExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../api/expenses";
import { Button } from "../components/Button";
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  updateCategory,
} from "../api/categories";

export function SheetDetailPage() {
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { id } = useParams<{ id: string }>();
  const [fetching, setFetching] = useState<boolean>(false);

  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalExpenses, setTotalExpenses] = useState<number>(0);
  const [filterCategoryId, setFilterCategoryId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [limit, setLimit] = useState<number>(10);

  const [sortBy, setSortBy] = useState<"spentAt" | "amount" | "createdAt">(
    "spentAt",
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const [creatingExpense, setCreatingExpense] = useState<boolean>(false);
  const [amount, setAmount] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [spentAt, setSpentAt] = useState<string>(
    new Date().toLocaleDateString("en-CA"),
  );
  const [categoryId, setCategoryId] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [creatingCategory, setCreatingCategory] = useState<boolean>(false);
  const [categoryName, setCategoryName] = useState<string>("");
  const [categoryColor, setCategoryColor] = useState<string>("#888888");
  const [categoryError, setCategoryError] = useState<string>("");

  const [activeCell, setActiveCell] = useState<{
    expenseId: number;
    field: "spentAt" | "description" | "categoryId" | "amount";
  } | null>(null);
  const [draftValue, setDraftValue] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [deleting, setDeleting] = useState<boolean>(false);

  const [managingCategories, setManagingCategories] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editCategoryName, setEditCategoryName] = useState<string>("");
  const [editCategoryColor, setEditCategoryColor] = useState<string>("#888888");
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null,
  );
  const [deleteCategoryError, setDeleteCategoryError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!id) return;

    async function loadData(sheetId: string) {
      try {
        setLoading(true);

        const sheetData = await fetchSheetsById(sheetId);
        setSheet(sheetData);

        const categories = await fetchCategories(sheetId);

        setCategories(categories);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load sheet details",
        );
      } finally {
        setLoading(false);
      }
    }

    loadData(id);
  }, [id]);

  const totalAmount = expenses.reduce(
    (sum, exp) => sum + (Number(exp.amount) || 0),
    0,
  );

  const loadExpenses = useCallback(async () => {
    if (!id) {
      return;
    }
    try {
      setFetching(true);
      const res = await fetchExpenses(id, {
        page,
        limit,
        categoryId: filterCategoryId ? Number(filterCategoryId) : undefined,
        search: debouncedSearch || undefined,
        sortBy,
        sortOrder,
      });
      setTotalPages(res.pagination.totalPages);
      setTotalExpenses(res.pagination.total);
      setExpenses(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to fetch expenses");
    } finally {
      setFetching(false);
    }
  }, [id, page, limit, sortBy, sortOrder, filterCategoryId, debouncedSearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    async function syncExpenses() {
      if (!id) {
        return;
      }
      try {
        setFetching(true);
        const res = await fetchExpenses(id, {
          page,
          limit,
          categoryId: filterCategoryId ? Number(filterCategoryId) : undefined,
          search: debouncedSearch || undefined,
          sortBy,
          sortOrder,
        });
        setTotalPages(res.pagination.totalPages);
        setTotalExpenses(res.pagination.total);
        setExpenses(res.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to fetch expenses",
        );
      } finally {
        setFetching(false);
      }
    }
    syncExpenses();
  }, [id, page, limit, sortBy, sortOrder, filterCategoryId, debouncedSearch]);

  async function handleExpenseCreate(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!id) {
      return;
    }
    if (!amount.trim() || Number.isNaN(Number(amount)) || Number(amount) <= 0) {
      setFormError("Invalid expense amount");
      return;
    }
    try {
      setFormError("");
      setSubmitting(true);
      await createExpense(id, {
        amount: Number(amount),
        description: description.trim() || undefined,
        spentAt: spentAt || undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
      });

      await loadExpenses();
      setAmount("");
      setDescription("");
      setSpentAt(new Date().toLocaleDateString("en-CA"));
      setCategoryId("");
      setCreatingExpense(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Unable to create expense",
      );
    } finally {
      setSubmitting(false);
    }
  }
  async function handleCategoryCreate(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!id) {
      return;
    }
    if (!categoryName.trim()) {
      setCategoryError("Enter a category name");
      return;
    }
    try {
      setCategoryError("");
      setSubmitting(true);
      const created = await createCategory(id, {
        name: categoryName.trim(),
        color: categoryColor,
      });
      setCategoryId(String(created.id));
      setCategoryColor("#888888");
      setCategoryName("");
      const categories = await fetchCategories(id);
      setCategories(categories);
      setCreatingCategory(false);
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : "Unable to create category",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDescriptionUpdate(expense: Expense) {
    if (!activeCell || saving) {
      return;
    }
    if (draftValue.trim() === (expense.description ?? "")) {
      setActiveCell(null);
      return;
    }
    try {
      setSaving(true);
      const resexpense = await updateExpense(expense.id, {
        description: draftValue.trim(),
      });
      setExpenses((prev) =>
        prev.map((exp) => {
          if (exp.id === expense.id) {
            return resexpense;
          } else {
            return exp;
          }
        }),
      );
      setDraftValue("");
      setActiveCell(null);
      setEditError(null);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Unable to update description",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDateUpdate(expense: Expense) {
    if (!id) {
      return;
    }
    if (!activeCell || saving || !draftValue) {
      return;
    }
    if (draftValue === expense.spentAt.slice(0, 10)) {
      setActiveCell(null);
      return;
    }
    try {
      setSaving(true);
      await updateExpense(expense.id, { spentAt: draftValue });
      await loadExpenses();
      setDraftValue("");
      setActiveCell(null);
      setEditError(null);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Unable to update date",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleCategoryUpdate(expense: Expense, categoryId: string) {
    if (!activeCell || saving) {
      return;
    }
    const nextCategoryId = categoryId ? Number(categoryId) : null;
    if (nextCategoryId === expense.categoryId) {
      setActiveCell(null);
      return;
    }
    try {
      setSaving(true);
      const resexpense = await updateExpense(expense.id, {
        categoryId: nextCategoryId,
      });
      setExpenses((prev) =>
        prev.map((exp) => {
          if (exp.id === expense.id) {
            return resexpense;
          } else {
            return exp;
          }
        }),
      );
      setDraftValue("");
      setActiveCell(null);
      setEditError(null);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Unable to update category",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleAmountUpdate(expense: Expense) {
    if (!activeCell || saving) {
      return;
    }
    if (
      !draftValue.trim() ||
      Number.isNaN(Number(draftValue)) ||
      Number(draftValue) <= 0
    ) {
      setEditError("Invalid expense amount");
      return;
    }
    const nextAmount = draftValue ? Number(draftValue) : undefined;
    if (nextAmount === Number(expense.amount)) {
      setActiveCell(null);
      return;
    }
    try {
      setSaving(true);
      const resexpense = await updateExpense(expense.id, {
        amount: nextAmount,
      });
      setExpenses((prev) =>
        prev.map((exp) => {
          if (exp.id === expense.id) {
            return resexpense;
          } else {
            return exp;
          }
        }),
      );
      setDraftValue("");
      setActiveCell(null);
      setEditError(null);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Unable to update amount",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleExpenseDelete(expenseId: string) {
    if (!id) {
      return;
    }

    if (deleting) {
      return;
    }

    try {
      setDeleting(true);
      await deleteExpense(expenseId);
      if (expenses.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await loadExpenses();
      }
      setEditError("");
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Failed to delete expense",
      );
    } finally {
      setDeleting(false);
    }
  }

  async function handleCategoryEdit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingCategory) {
      setCategoryError("Unable to edit category");
      return;
    }
    if (
      !id ||
      (editCategoryColor === editingCategory.color &&
        editCategoryName === editingCategory.name)
    ) {
      setEditingCategory(null);
      return;
    }

    if (!editCategoryName.trim()) {
      setCategoryError(
        `Enter a category name, current name ${editCategoryName}`,
      );
      return;
    }

    try {
      setCategoryError("");
      setSubmitting(true);
      await updateCategory(editingCategory.id, {
        name: editCategoryName.trim(),
        color: editCategoryColor,
      });
      setEditCategoryColor("#888888");
      setEditCategoryName("");
      const categories = await fetchCategories(id);
      await loadExpenses();
      setCategories(categories);
      setEditingCategory(null);
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : "Unable to create category",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCategoryDelete() {
    if (!deletingCategory) {
      setDeleteCategoryError("Unable to delete category");
      return;
    }
    if (!id) {
      return;
    }
    try {
      setSubmitting(true);
      await deleteCategory(deletingCategory.id);
      const categories = await fetchCategories(id);
      await loadExpenses();
      setCategories(categories);
      setDeletingCategory(null);
      setDeleteCategoryError("");
    } catch (err) {
      setDeleteCategoryError(
        err instanceof Error ? err.message : "Failed to delete",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSort(field: "spentAt" | "amount") {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
    setPage(1);
  }

  return (
    <div className="min-h-screen f bg-black text-white p-4 pt-0 sm:p-8 sm:pt-0">
      {managingCategories && (
        <div
          className={`animate-fade-in fixed inset-0  backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-opacity ${submitting ? "pointer-events-none" : ""}`}
        >
          <div
            className={`relative bg-gray-900 border backdrop-blur-xl  border-slate-700 rounded-xl p-6 max-w-md   `}
          >
            <div className="flex justify-end m-0 translate-x-3 -translate-y-3">
              <Button
                disabled={submitting}
                type="button"
                className="flex items-center justify-center p-0! leading-none"
                variant="icon"
                size="sm"
                onClick={() => {
                  setManagingCategories(false);
                  setFormError("");
                }}
              >
                ×
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-1 gap-1">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="m-1 relative transition flex gap-2 items-center  duration-200 "
                >
                  <span
                    className="inline-block rounded p-2 w-30 text-center text-md text-white"
                    style={{
                      backgroundColor: category.color || "#6b7280",
                    }}
                  >
                    {category.name}
                  </span>
                  <Button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setEditingCategory(category);
                      setEditCategoryName(category.name);
                      setEditCategoryColor(category.color);
                    }}
                    size="sm"
                    variant="icon"
                    className=""
                  >
                    ✎
                  </Button>
                  <Button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDeletingCategory(category);
                    }}
                    size="sm"
                    variant="icon"
                    className="text-red-400! transition-color border-red-400! hover:bg-red-900! "
                  >
                    🗑
                  </Button>
                </div>
              ))}
            </div>

            {formError && (
              <div>
                {" "}
                <p className="text-red-400">{formError}</p>
              </div>
            )}
            <div className="flex justify-center mt-5 mb-0 ">
              <Button
                disabled={submitting}
                className="flex items-center justify-center p"
                variant="secondary"
                size="md"
                onClick={() => {
                  setCreatingCategory(true);
                }}
              >
                Create category
              </Button>
            </div>
          </div>

          {editingCategory && (
            <div
              className={`animate-fade-in fixed inset-0  backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-opacity ${submitting ? "pointer-events-none" : ""}`}
            >
              <div
                className={`relative bg-gray-900 border backdrop-blur-xl  border-slate-700 rounded-xl p-6 max-w-md   `}
              >
                {submitting && (
                  <div className=" absolute align-items inset-0 bg-black/70 backdrop-blur-xl rounded-xl border-black flex justify-center items-center z-5">
                    <p className=""> Submitting...</p>
                  </div>
                )}
                <div className="flex justify-end m-0 translate-x-3 -translate-y-3">
                  <Button
                    disabled={submitting}
                    className=" flex items-center justify-center p-0! leading-none"
                    variant="icon"
                    onClick={() => {
                      setEditingCategory(null);
                      setCategoryError("");
                    }}
                  >
                    ×
                  </Button>
                </div>
                <form
                  className="flex flex-wrap justify-center items-center gap-2 "
                  onSubmit={handleCategoryEdit}
                >
                  <input
                    disabled={submitting}
                    className="  bg-slate-800 rounded-sm pt-4 pb-3 pl-2 "
                    value={editCategoryName}
                    onChange={(e) => setEditCategoryName(e.target.value)}
                    placeholder="Enter new name"
                  />
                  <input
                    disabled={submitting}
                    type="color"
                    className="  bg-slate-800 rounded-sm  p-0 w-13 h-14"
                    value={editCategoryColor}
                    onChange={(e) => setEditCategoryColor(e.target.value)}
                    placeholder="Select color"
                  />
                  <Button disabled={submitting} className=" " type="submit">
                    Submit
                  </Button>
                </form>
                {categoryError && (
                  <div>
                    {" "}
                    <p className="text-red-400">{categoryError}</p>
                  </div>
                )}
              </div>
            </div>
          )}
          {deletingCategory && (
            <div
              className={`animate-fade-in fixed inset-0  backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-opacity ${submitting ? "pointer-events-none" : ""}`}
            >
              <div
                className={`bg-gray-900 flex flex-wrap gap-2 justify-center border backdrop-blur-xl min-h-30 border-slate-700 rounded-xl p-6 max-w-md w-full  `}
              >
                <p className="flex justify-center">
                  Are you sure you want to delete this category?
                </p>
                <Button
                  disabled={submitting}
                  onClick={handleCategoryDelete}
                  className="text-red-400! hover:bg-red-800! border-red-400!"
                >
                  Delete
                </Button>
                <Button
                  disabled={submitting}
                  onClick={() => {
                    setDeletingCategory(null);
                    setDeleteCategoryError("");
                  }}
                >
                  Cancel
                </Button>
              </div>
              {deleteCategoryError && (
                <p className="text-red-400 text-sm w-full text-center">
                  {deleteCategoryError}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {creatingExpense && (
        <div
          className={`animate-fade-in fixed inset-0  backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-opacity ${submitting ? "pointer-events-none" : ""}`}
        >
          <div
            className={`relative bg-gray-900 border backdrop-blur-xl  border-slate-700 rounded-xl p-6 max-w-md   `}
          >
            <form
              className="flex flex-col items-center gap-2 "
              onSubmit={handleExpenseCreate}
            >
              <input
                disabled={submitting}
                className=" w-full bg-slate-800 rounded-sm p-1 pl-2 mt-2"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter description"
              />
              <div className="grid grid-cols-10 gap-3">
                {submitting && (
                  <div className=" absolute align-items inset-0 bg-black/70 backdrop-blur-xl rounded-xl border-black flex justify-center items-center z-5">
                    <p className=""> Submitting...</p>
                  </div>
                )}
                <input
                  disabled={submitting}
                  className="w-full col-span-5  bg-slate-800 rounded-sm p-1 pl-2 mt-2"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                />
                <select
                  className="w-full bg-slate-800 col-span-4 rounded-sm p-1 pl-2 mt-2 ml-0 text-white"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  <option
                    className="bg-gray-900 rounded-sm text-white"
                    value=""
                  >
                    -
                  </option>
                  {categories.map((category) => (
                    <option
                      key={category.id}
                      className="bg-gray-900 rounded-sm text-white"
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  onClick={() => setCreatingCategory(true)}
                  variant="icon"
                  size="sm"
                  className="flex items-center justify-center p-0!  -translate-x-2 mt-2 leading-none"
                >
                  +
                </Button>
              </div>
              <input
                type="date"
                disabled={submitting}
                className="w-full [color-scheme:dark]  bg-slate-800 rounded-sm p-1 pl-2 mt-2"
                value={spentAt}
                onChange={(e) => setSpentAt(e.target.value)}
                placeholder="Enter date"
              />
              <div className="flex justify-end gap-2 mt-2">
                <Button disabled={submitting} className=" " type="submit">
                  Submit
                </Button>
                <Button
                  disabled={submitting}
                  className=" "
                  onClick={() => {
                    setCreatingExpense(false);
                    setCategoryError("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
            {formError && (
              <div>
                {" "}
                <p className="text-red-400">{formError}</p>
              </div>
            )}
          </div>
        </div>
      )}
      {creatingCategory && (
        <div
          className={`animate-fade-in fixed inset-0  backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-opacity ${submitting ? "pointer-events-none" : ""}`}
        >
          <div
            className={`relative bg-gray-900 border backdrop-blur-xl  border-slate-700 rounded-xl p-6 max-w-md   `}
          >
            {submitting && (
              <div className=" absolute align-items inset-0 bg-black/70 backdrop-blur-xl rounded-xl border-black flex justify-center items-center z-5">
                <p className="">Submitting...</p>
              </div>
            )}

            <div className="flex justify-between m-0 ">
              <p className="-translate-y-">Create a new category:</p>
              <Button
                disabled={submitting}
                type="button"
                className="flex items-center justify-center p-0! leading-none translate-x-3 -translate-y-3 "
                size="sm"
                variant="icon"
                onClick={() => {
                  setCreatingCategory(false);
                  setCategoryError("");
                  setCategoryName("");
                  setCategoryColor("#888888");
                }}
              >
                ×
              </Button>
            </div>
            <form
              className="flex flex-col items-center gap-2 "
              onSubmit={handleCategoryCreate}
            >
              <div className="flex justify-center gap-2">
                <input
                  disabled={submitting}
                  className="  bg-slate-800 rounded-sm p-1 pl-2 mt-0"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="Enter category name"
                />
                <input
                  disabled={submitting}
                  type="color"
                  className=" [color-scheme:dark]  bg-slate-800 rounded-sm  p-1.5 h-11 w-11 justify-center flex"
                  value={categoryColor}
                  onChange={(e) => setCategoryColor(e.target.value)}
                  placeholder="Select Color"
                />
              </div>
              <div className="flex justify-end gap-2 mt-2">
                <Button
                  disabled={submitting}
                  className=" "
                  variant="secondary"
                  type="submit"
                  size="sm"
                >
                  Submit
                </Button>
              </div>
            </form>
            {categoryError && (
              <p className="text-red-400 text-sm">{categoryError}</p>
            )}
          </div>
        </div>
      )}
      <div className="-translate-y-11">
        <Link to="/" className="text-purple-400 hover:underline">
          ← Back to all sheets
        </Link>
        <div className="flex items-baseline justify-between mt-4 mb-6">
          <h1 className="text-3xl font-sans font-bold">
            {sheet ? sheet.name : `Sheet #${id}`}
          </h1>
        </div>

        {error && (
          <div className="text-red-400 bg-red-950/50 p-4 rounded font-sans mb-4">
            {error}
          </div>
        )}
        <div className="flex place-content-between">
          <div className="flex">
            <Button
              variant="icon"
              size="md"
              className="mb-2 flex items-center justify-center p-0! leading-none"
              onClick={() => setCreatingExpense(true)}
            >
              +
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="mb-2 ml-2  leading-none"
              onClick={() => setManagingCategories(true)}
            >
              Manage Categories
            </Button>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-2 mr-0 sm:mr-10">
          <div className="flex flex-wrap justify-between sm:justify-start gap-2">
            <input
              value={searchQuery}
              className="bg-slate-800 rounded-sm h-8  w-full sm:w-auto"
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select
              className="bg-slate-800 col-span-4 rounded-sm p-1 pl-2  ml-0 text-white"
              value={filterCategoryId}
              onChange={(e) => {
                setFilterCategoryId(e.target.value);
                setPage(1);
              }}
            >
              <option className="bg-gray-900 rounded-sm text-white" value="">
                All categories
              </option>
              {categories.map((category) => (
                <option
                  key={category.id}
                  className="bg-gray-900 rounded-sm text-white"
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
            {(searchQuery || filterCategoryId) && (
              <Button
                onClick={() => {
                  setSearchQuery("");
                  setDebouncedSearch("");
                  setFilterCategoryId("");
                  setPage(1);
                }}
              >
                Reset
              </Button>
            )}
            <select
              value={limit}
              className="bg-slate-800 col-span-4 rounded-sm p-0 ml-0 text-white"
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={10} className="bg-gray-900 rounded-sm text-white">
                10
              </option>
              <option value={25} className="bg-gray-900 rounded-sm text-white">
                25
              </option>
              <option value={50} className="bg-gray-900 rounded-sm text-white">
                50
              </option>
              <option value={100} className="bg-gray-900 rounded-sm text-white">
                100
              </option>
            </select>
          </div>

          {!loading && totalExpenses > 0 && (
            <span className="text-sm self-end font-sans text-gray-400 self-end mr-0 sm:mr-11 mt-4.5 ">
              {totalExpenses} row{totalExpenses === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {loading && <p className="text-gray-400">Loading expenses...</p>}
        {!loading &&
          !error &&
          totalExpenses === 0 &&
          (expenses.length === 0 && (debouncedSearch || filterCategoryId) ? (
            <p className="text-gray-400">No expenses match your filters.</p>
          ) : (
            <p className="text-gray-400">No expenses recorded yet.</p>
          ))}
        {!loading && !error && expenses.length > 0 && (
          <div className="rounded border border-gray-600/70 bg-gray-950 shadow-lg mr-0 sm:mr-10">
            <div className="relative">
              {deleting && (
                <div className=" absolute align-items inset-0 bg-black/70 backdrop-blur-xl rounded-xl border-black flex justify-center items-center z-5">
                  <p className=""> Deleting...</p>
                </div>
              )}
              {fetching && !deleting && (
                <div className=" animate-fade-in transition-opacity absolute align-items inset-0 bg-black/70 backdrop-blur-xl rounded-xl border-black flex justify-center items-center z-5">
                  <p className=""> Loading...</p>
                </div>
              )}
              <div className="overflow-x-auto sm:overflow-visible">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-950 text-md font-weight-400 text-gray-400">
                      <th
                        className="w-36 border-r border-gray-800 px-4 py-1.5 font-sans cursor-pointer"
                        onClick={() => handleSort("spentAt")}
                      >
                        <div className="flex justify-between">
                          <p>Date</p>
                          {sortBy === "spentAt" && sortOrder === "asc" && (
                            <p>↑</p>
                          )}
                          {sortBy === "spentAt" && sortOrder === "desc" && (
                            <p>↓</p>
                          )}
                        </div>
                      </th>
                      <th className="border-r border-gray-800 px-1.5 sm:px-4 py-2.5 font-sans">
                        Description
                      </th>
                      <th className="w-10 sm:w-40 border-r border-gray-800 px-1.3 sm:px-4 py-2.5 font-sans">
                        Category
                      </th>
                      <th
                        className="w-10 sm:w-36 px-1.5 py-2.5 text-right font-sans cursor-pointer"
                        onClick={() => handleSort("amount")}
                      >
                        <div className="flex justify-between">
                          <p>Amount</p>
                          {sortBy === "amount" && sortOrder === "asc" && (
                            <p>↑</p>
                          )}
                          {sortBy === "amount" && sortOrder === "desc" && (
                            <p>↓</p>
                          )}
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-600/70">
                    {expenses.map((expense) => (
                      <tr
                        key={expense.id}
                        className={`group transition-colors hover:bg-purple-800/10 ${deleting ? "bg-gray-800! text-gray-900! italic" : ""}`}
                      >
                        {/* Date */}
                        <td
                          onClick={() => {
                            if (
                              activeCell?.expenseId === expense.id &&
                              activeCell?.field === "spentAt"
                            ) {
                              return;
                            }
                            setActiveCell({
                              expenseId: expense.id,
                              field: "spentAt",
                            });
                            setDraftValue(expense.spentAt.slice(0, 10));
                          }}
                          className="relative border-r border-gray-600/70 px-4 py-2 font-sans text-xs text-gray-300 transition-colors hover:bg-purple-800/10"
                        >
                          {expense.id === activeCell?.expenseId &&
                          activeCell.field === "spentAt" ? (
                            <input
                              type="date"
                              onBlur={() => handleDateUpdate(expense)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleDateUpdate(expense);
                                }
                                if (e.key === "Escape") {
                                  setActiveCell(null);
                                  setDraftValue("");
                                }
                              }}
                              className={`w-full ${saving ? "bg-slate-900" : "bg-slate-800"} [color-scheme:dark] absolute inset-0 h-full px-4 py-2  text-white outline-none`}
                              autoFocus
                              onChange={(e) => setDraftValue(e.target.value)}
                              value={draftValue}
                            />
                          ) : (
                            new Date(expense.spentAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )
                          )}
                        </td>

                        {/* Description */}
                        <td
                          onClick={() => {
                            if (
                              activeCell?.expenseId === expense.id &&
                              activeCell?.field === "description"
                            ) {
                              return;
                            }
                            setActiveCell({
                              expenseId: expense.id,
                              field: "description",
                            });
                            setDraftValue(expense.description ?? "");
                          }}
                          className="max-w-[100px] sm:max-w-xs break-words relative border-r border-gray-600/70 px-4 py-2 text-gray-200 transition-colors hover:bg-purple-800/10"
                        >
                          {expense.id === activeCell?.expenseId &&
                          activeCell.field === "description" ? (
                            <input
                              onBlur={() => handleDescriptionUpdate(expense)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleDescriptionUpdate(expense);
                                }
                                if (e.key === "Escape") {
                                  setActiveCell(null);
                                  setDraftValue("");
                                }
                              }}
                              className={`w-full ${saving ? "bg-slate-900" : "bg-slate-800"} absolute inset-0 h-full px-4 py-2  text-white outline-none`}
                              autoFocus
                              onChange={(e) => setDraftValue(e.target.value)}
                              value={draftValue}
                            />
                          ) : (
                            expense.description || "—"
                          )}
                        </td>

                        {/* Category */}
                        <td
                          onClick={() => {
                            if (
                              activeCell?.expenseId === expense.id &&
                              activeCell?.field === "categoryId"
                            ) {
                              return;
                            }
                            setActiveCell({
                              expenseId: expense.id,
                              field: "categoryId",
                            });
                            setDraftValue(
                              expense.categoryId
                                ? String(expense.categoryId)
                                : "",
                            );
                          }}
                          className="max-w-[1px] sm:max-w-xs relative border-r border-gray-600/70 px-1.5 py-2 transition-colors hover:bg-purple-800/10"
                        >
                          {expense.id === activeCell?.expenseId &&
                          activeCell.field === "categoryId" ? (
                            <select
                              onBlur={(e) =>
                                handleCategoryUpdate(expense, e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Escape") {
                                  setActiveCell(null);
                                }
                              }}
                              className={`w-full ${saving ? "bg-slate-900" : "bg-slate-800"} absolute inset-0 h-full px-4 py-2  text-white outline-none`}
                              autoFocus
                              onChange={(e) => {
                                handleCategoryUpdate(expense, e.target.value);
                              }}
                              value={draftValue}
                            >
                              <option
                                className="bg-gray-900 rounded-sm text-white"
                                value=""
                              >
                                -
                              </option>
                              {categories.map((category) => (
                                <option
                                  key={category.id}
                                  className="bg-gray-900 rounded-sm text-white"
                                  value={category.id}
                                >
                                  {category.name}
                                </option>
                              ))}
                            </select>
                          ) : expense.category ? (
                            <span
                              className="inline-block rounded px-1.5 py-0.5 text-xs text-white"
                              style={{
                                backgroundColor:
                                  expense.category.color || "#6b7280",
                              }}
                            >
                              {expense.category.name}
                            </span>
                          ) : (
                            <span className="text-gray-500">-</span>
                          )}
                        </td>

                        {/* Amount */}
                        <td
                          onClick={() => {
                            if (
                              activeCell?.expenseId === expense.id &&
                              activeCell?.field === "amount"
                            ) {
                              return;
                            }
                            setActiveCell({
                              expenseId: expense.id,
                              field: "amount",
                            });
                            setDraftValue(String(expense.amount));
                          }}
                          className="relative px-1.5 py-2 text-right font-sans text-sm font-semibold tabular-nums text-emerald-400/80 transition-colors hover:bg-purple-800/10"
                        >
                          <div className="flex justify-end items-center gap-1 sm:gap-2">
                            €
                            {expense.id === activeCell?.expenseId &&
                            activeCell.field === "amount" ? (
                              <input
                                onBlur={() => handleAmountUpdate(expense)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    handleAmountUpdate(expense);
                                  }
                                  if (e.key === "Escape") {
                                    setActiveCell(null);
                                    setDraftValue("");
                                  }
                                }}
                                className={`w-full ${saving ? "bg-slate-900" : "bg-slate-800"} text-right absolute inset-0 h-full px-4 py-2  text-white outline-none`}
                                autoFocus
                                onChange={(e) => setDraftValue(e.target.value)}
                                value={draftValue}
                              />
                            ) : (
                              Number(expense.amount).toFixed(2)
                            )}
                            <Button
                              disabled={deleting}
                              variant="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleExpenseDelete(String(expense.id));
                              }}
                              className="md:hidden flex items-center justify-center p-0!   text-red-400! border-red-400! hover:bg-red-900!"
                            >
                              🗑
                            </Button>
                          </div>
                          <div className="animate-fade-in transition-opacity absolute left-full top-1/2 -translate-y-1/2 pl-2 opacity-0 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 group-focus-within:opacity-100">
                            <Button
                              disabled={deleting}
                              variant="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleExpenseDelete(String(expense.id));
                              }}
                              className="hidden md:flex items-center justify-center p-0!  leading-none text-red-400! border-red-400! hover:bg-red-900!"
                            >
                              🗑
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-gray-700 bg-gray-900/80 font-sans">
                      <td
                        colSpan={3}
                        className="border-r border-gray-600/70 px-2 py-2.5 text-right font-sans text-md font-weight-400  text-gray-400"
                      >
                        Total:
                      </td>
                      <td className="px-1.5 py-2.5 md:text-right font-sans text-base font-bold tabular-nums text-emerald-400">
                        €{totalAmount.toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}
        {totalPages > 1 && (
          <div className="flex">
            <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <p>
              Page {page} of {totalPages}
            </p>
            <Button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        )}
        {editError && <p className="text-red-400 text-sm mt-2">{editError}</p>}
      </div>
    </div>
  );
}
