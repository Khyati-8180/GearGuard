import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './Dashboard.css';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalEquipment: 0,
        activeEquipment: 0,
        scrappedEquipment: 0,
        totalRequests: 0,
        newRequests: 0,
        inProgressRequests: 0,
        repairedRequests: 0,
        scrapRequests: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [equipmentRes, requestsRes] = await Promise.all([
                api.get('/equipment'),
                api.get('/requests')
            ]);

            const equipment = equipmentRes.data.equipment;
            const requests = requestsRes.data.requests;

            setStats({
                totalEquipment: equipment.length,
                activeEquipment: equipment.filter(e => e.status === 'Active').length,
                scrappedEquipment: equipment.filter(e => e.status === 'Scrapped').length,
                totalRequests: requests.length,
                newRequests: requests.filter(r => r.status === 'New').length,
                inProgressRequests: requests.filter(r => r.status === 'In Progress').length,
                repairedRequests: requests.filter(r => r.status === 'Repaired').length,
                scrapRequests: requests.filter(r => r.status === 'Scrap').length
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <div className="container">
                <div className="dashboard-header">
                    <div>
                        <h1 className="fade-in">Welcome back, {user.firstName}! 👋</h1>
                        <p className="text-secondary">Here's what's happening with your maintenance operations</p>
                    </div>
                </div>

                <div className="stats-grid">
                    <div className="stat-card card fade-in" style={{ animationDelay: '0.1s' }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
                            📦
                        </div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.totalEquipment}</div>
                            <div className="stat-label">Total Equipment</div>
                            <div className="stat-detail">
                                <span className="text-success">{stats.activeEquipment} Active</span>
                                {stats.scrappedEquipment > 0 && (
                                    <span className="text-danger"> • {stats.scrappedEquipment} Scrapped</span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="stat-card card fade-in" style={{ animationDelay: '0.2s' }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}>
                            🔧
                        </div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.totalRequests}</div>
                            <div className="stat-label">Total Requests</div>
                            <div className="stat-detail">
                                <span className="text-warning">{stats.newRequests} New</span>
                                <span> • {stats.inProgressRequests} In Progress</span>
                            </div>
                        </div>
                    </div>

                    <div className="stat-card card fade-in" style={{ animationDelay: '0.3s' }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #4facfe, #00f2fe)' }}>
                            ✅
                        </div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.repairedRequests}</div>
                            <div className="stat-label">Repaired</div>
                            <div className="stat-detail">
                                <span className="text-success">Completed successfully</span>
                            </div>
                        </div>
                    </div>

                    <div className="stat-card card fade-in" style={{ animationDelay: '0.4s' }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #fa709a, #fee140)' }}>
                            ⚠️
                        </div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.scrapRequests}</div>
                            <div className="stat-label">Scrapped</div>
                            <div className="stat-detail">
                                <span className="text-danger">Equipment marked unusable</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="quick-actions">
                    <h2 className="section-title">Quick Actions</h2>
                    <div className="actions-grid">
                        <Link to="/equipment/new" className="action-card card card-glass">
                            <div className="action-icon">➕</div>
                            <h3>Add Equipment</h3>
                            <p>Register new equipment in the system</p>
                        </Link>

                        <Link to="/requests/new" className="action-card card card-glass">
                            <div className="action-icon">🔨</div>
                            <h3>Create Request</h3>
                            <p>Report a maintenance issue</p>
                        </Link>

                        <Link to="/requests/kanban" className="action-card card card-glass">
                            <div className="action-icon">📋</div>
                            <h3>View Kanban</h3>
                            <p>Manage requests on the board</p>
                        </Link>

                        {(user.role === 'Admin' || user.role === 'Manager') && (
                            <Link to="/teams" className="action-card card card-glass">
                                <div className="action-icon">👥</div>
                                <h3>Manage Teams</h3>
                                <p>Organize maintenance teams</p>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
