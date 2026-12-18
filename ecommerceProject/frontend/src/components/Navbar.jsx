import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Typography from '@mui/material/Typography';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-10 border-b bg-white shadow-sm">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Typography variant="h6" component="span" sx={{ fontWeight: 500 }}>Lifestyle</Typography>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/" className="hover:text-black-600">Home</Link>
          <Link to="/cart" className="hover:text-slate-600">Cart</Link>
          {user ? (
            <>
              <span className="hidden text-gray-500 sm:inline">Hi, {user.name}</span>
              <button onClick={handleLogout} className="rounded bg-gray-100 px-3 py-1 hover:bg-gray-200">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-black-600">Login</Link>
              <Link to="/register" className="rounded bg-slate-400 px-3 py-1 text-white hover:bg-amber-500">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
