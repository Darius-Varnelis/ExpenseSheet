import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SheetsPage } from './pages/SheetsPage';
import { SheetDetailPage } from './pages/SheetDetailPage';
import {useAuth} from './hooks/useAuth'
import { Navigate } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { signOut } from './api/auth';
import { Button } from './components/Button';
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
                <Button type="button" onClick={handleSignOut} className = "absolute top-3 right-3">Sign Out</Button> 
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