import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SheetsPage } from './pages/SheetsPage';
import { SheetDetailPage } from './pages/SheetDetailPage';
import {useAuth} from './hooks/useAuth'
import { Navigate } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { signOut } from './api/auth';
function App() {
  const {user, loading} = useAuth();
  if (loading) return <div>Loading...</div>;
  async function handleSignOut(){
    await signOut();
    window.location.href = '/login';
  }
  return (
    <BrowserRouter>
  {user && (  
                <button type="button" className="text-md font-extrabold text-white absolute top-4 right-4 font-sans px-3 py-3 border rounded-xl border-gray-100/70 bg-gray-900 hover:bg-purple-800/10 cursor-pointer" onClick={handleSignOut} >Sign Out</button> 
           )}
      <Routes>
        <Route path="/" element={user ? <SheetsPage /> : <Navigate to="/login" replace />} />
        <Route path="/sheets/:id" element={user ? <SheetDetailPage /> : <Navigate to="/login" replace />} />
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;