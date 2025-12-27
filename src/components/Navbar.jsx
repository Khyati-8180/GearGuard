import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    if (!user) return null;

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/dashboard" className="navbar-brand">
                    <span className="brand-icon">⚙️</span>
                    <span className="brand-text">GearGuard</span>
                </Link>

                <div className="navbar-menu">
                    <Link
                        to="/dashboard"
                        className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                    >
                        Dashboard
                    </Link>

                    <Link
                        to="/equipment"
                        className={`nav-link ${isActive('/equipment') ? 'active' : ''}`}
                    >
                        Equipment
                    </Link>

                    {(user.role === 'Admin' || user.role === 'Manager') && (
                        <Link
                            to="/teams"
                            className={`nav-link ${isActive('/teams') ? 'active' : ''}`}
                        >
                            Teams
                        </Link>
                    )}

                    <Link
                        to="/requests/kanban"
                        className={`nav-link ${isActive('/requests/kanban') ? 'active' : ''}`}
                    >
                        Kanban
                    </Link>

                    <Link
                        to="/requests/calendar"
                        className={`nav-link ${isActive('/requests/calendar') ? 'active' : ''}`}
                    >
                        Calendar
                    </Link>
                </div>

                <div className="navbar-user">
                    <div className="user-info">
                        <div className="user-avatar">
                            {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <div className="user-details">
                            <div className="user-name">{user.firstName} {user.lastName}</div>
                            <div className="user-role">{user.role}</div>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
