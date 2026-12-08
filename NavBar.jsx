import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  return (
    <header className="topbar">
      <Link className="brand" to="/">MediSlot<span>.</span></Link>
      <nav aria-label="Main navigation">
        {user ? (
          <>
            <Link to="/book">Book visit</Link>
            {role === 'doctor' ? (
              <Link to="/doctor">Doctor panel</Link>
            ) : (
              <Link to="/my-appointments">My appointments</Link>
            )}
            <button className="link-button" onClick={logout}>Sign out</button>
          </>
        ) : (
          <Link to="/">Sign in</Link>
        )}
      </nav>
    </header>
  );
}
