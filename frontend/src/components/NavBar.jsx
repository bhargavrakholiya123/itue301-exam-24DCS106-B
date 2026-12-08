import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          MediSlot
        </Link>

        <nav className="nav-links">
          {!token && (
            <Link to="/" className="nav-link">
              Login
            </Link>
          )}

          {token && role === 'patient' && (
            <>
              <Link to="/book" className="nav-link">
                Book Appointment
              </Link>
              <Link to="/my-appointments" className="nav-link">
                My Appointments
              </Link>
              <span className="nav-user">{user?.name}</span>
              <button type="button" className="btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

          {token && role === 'doctor' && (
            <>
              <Link to="/doctor" className="nav-link">
                Doctor Panel
              </Link>
              <span className="nav-user">{user?.name}</span>
              <button type="button" className="btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

          {token && role !== 'patient' && role !== 'doctor' && (
            <>
              <span className="nav-user">{user?.name}</span>
              <button type="button" className="btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default NavBar;
