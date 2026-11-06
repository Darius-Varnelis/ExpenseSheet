import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SheetsPage } from './pages/SheetsPage';
import { SheetDetailPage } from './pages/SheetDetailPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SheetsPage />} />
        <Route path="/sheets/:id" element={<SheetDetailPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;