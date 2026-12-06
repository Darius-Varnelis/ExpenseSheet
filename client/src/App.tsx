import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SheetsPage } from "./pages/SheetsPage";
import { SheetDetailPage } from "./pages/SheetDetailPage";
import { useAuth } from "./hooks/useAuth";
import { Navigate } from "react-router-dom";
import { LoginPage } from "./pages/LoginPage";
import { signOut } from "./api/auth";
import { Button } from "./components/Button";
function App() {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  async function handleSignOut() {
    await signOut();
    window.location.href = "/login";
  }
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-black">
        {user && (
          <div className="bg-black flex justify-end items-center gap-3 p-4 pb-0 sm:pb-0 sm:px-8">
            {user.image ? (
              <img
                src={user.image}
                className="h-8 w-8 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="h-8 w-8 rounded-full flex items-center justify-center bg-slate-700 text-white text-sm font-semibold">
                {user.name?.[0] ?? user.email[0]}
              </div>
            )}
            <Button type="button" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        )}
        <Routes>
          <Route
            path="/"
            element={user ? <SheetsPage /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/sheets/:id"
            element={
              user ? <SheetDetailPage /> : <Navigate to="/login" replace />
            }
          />
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : <LoginPage />}
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
