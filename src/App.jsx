import { Navigate, Route, Routes } from 'react-router-dom';
import AppNavbar from './components/AppNavbar.jsx';
import FavoritesPage from './pages/FavoritesPage.jsx';
import QuizPage from './pages/QuizPage.jsx';
import WordsPage from './pages/WordsPage.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <AppNavbar />
      <div className="container py-4">
        <Routes>
          <Route path="/" element={<WordsPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
