import { Link, Outlet } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';

export function Layout() {
  return (
    <div className="app-shell">
      <div className="top-bar">
        <Link to="/" className="brand" style={{ textDecoration: 'none' }}>
          <span className="brand-frog">🐸</span> Sapo Verde
        </Link>
        <div className="nav-links">
          <Link to="/hall-da-fama">🏆 Hall da Fama</Link>
          <ThemeToggle />
        </div>
      </div>
      <Outlet />
    </div>
  );
}
