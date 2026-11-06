import { useParams, Link } from 'react-router-dom';
import { useState , useEffect} from 'react';
import type { Sheet, Expense } from '../types';
import { fetchSheetsById } from '../api/sheets';
import { fetchExpenses } from '../api/expenses';

export function SheetDetailPage() {
    const [sheet, setSheet] = useState<Sheet | null>(null);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const { id } = useParams<{ id: string }>();
    useEffect(() => {
    
      if (!id) return;

      async function loadData(sheetId: string) {
        try {
          setLoading(true);

          
          const sheetData = await fetchSheetsById(sheetId);
          setSheet(sheetData);

          
          const expensesRes = await fetchExpenses(sheetId);
          
          setExpenses(expensesRes.data);

        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to load sheet details');
        } finally {
          setLoading(false);
        }
      }

      loadData(id);
    }, [id]);
    const totalAmount = expenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);

    return (
      <div className="min-h-screen bg-black text-white p-8">
        <div className=" mx-auto">
          <Link to="/" className="text-purple-400 hover:underline">
            Back to all sheets
          </Link>
          <div className="flex items-baseline justify-between mt-4 mb-6">
            <h1 className="text-3xl font-sans font-bold">
              {sheet ? sheet.name : `Sheet #${id}`}
            </h1>
            {!loading && expenses.length > 0 && (
              <span className="text-sm font-sans text-gray-400">
                {expenses.length} row{expenses.length === 1 ? '' : 's'}
              </span>
            )}
          </div>

          {loading && <p className="text-gray-400">Loading expenses...</p>}
          {error && (
            <div className="text-red-400 bg-red-950/50 p-4 rounded font-sans mb-4">
              {error}
            </div>
          )}
          {!loading && !error && expenses.length === 0 && (
            <p className="text-gray-400">No expenses recorded yet.</p>
          )}

          {!loading && !error && expenses.length > 0 && (
            <div className="overflow-x-auto rounded border border-gray-600/70 bg-gray-950 shadow-lg">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-950 text-md font-weight-400 text-gray-400 ">
                    <th className="w-36 border-r border-gray-800 px-4 py-2.5 font-sans">
                      Date
                    </th>
                    <th className="border-r border-gray-800 px-4 py-2.5 font-sans">
                      Description
                    </th>
                    <th className="w-40 border-r border-gray-800 px-4 py-2.5 font-sans">
                      Category
                    </th>
                    <th className="w-36 px-4 py-2.5 text-right font-sans">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-600/70">
                  {expenses.map((expense) => (
                    <tr
                      key={expense.id}
                      className=""
                    >


                      {/* Date */}
                      <td className="border-r border-gray-600/70 px-4 py-2 font-sans text-xs text-gray-300 transition-colors hover:bg-purple-800/10">
                        {new Date(expense.spentAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>

                      {/* Description */}
                      <td className="border-r border-gray-600/70 px-4 py-2 text-gray-200 transition-colors hover:bg-purple-800/10">
                        {expense.description || "—"}
                      </td>

                      {/* Category */}
                      <td className="border-r border-gray-600/70 px-4 py-2 transition-colors hover:bg-purple-800/10">
                        {expense.category ? (
                          <span
                            className="inline-block rounded px-2 py-0.5 text-xs text-white"
                            style={{
                              backgroundColor: expense.category.color || "#6b7280",
                            }}
                          >
                            {expense.category.name}
                          </span>
                        ) : (
                          <span className="text-gray-500">-</span>
                        )}
                      </td>

                      {/* Amount */}
                      <td className="px-4 py-2 text-right font-sans text-sm font-semibold tabular-nums text-emerald-400/80 transition-colors hover:bg-purple-800/10">
                        ${Number(expense.amount).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-gray-700 bg-gray-900/80 font-sans">
                    <td
                      colSpan={3}
                      className="border-r border-gray-600/70 px-2 py-2.5 text-right font-sans text-md font-weight-400 uppercasetext-gray-400"
                    >
                      Total:
                    </td>
                    <td className="px-4 py-2.5 text-right font-sans text-base font-bold tabular-nums text-emerald-400">
                      ${totalAmount.toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </div>
    );
}