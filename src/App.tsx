import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { SessionProvider } from './contexts/SessionContext';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { RoomPage } from './pages/RoomPage';
import { HallOfFamePage } from './pages/HallOfFamePage';
import { AdminPage } from './pages/AdminPage';

function App() {
  return (
    <ThemeProvider>
      <SessionProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<LoginPage />} />
              <Route path="/sala/:roomId" element={<RoomPage />} />
              <Route path="/hall-da-fama" element={<HallOfFamePage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </SessionProvider>
    </ThemeProvider>
  );
}

export default App;
