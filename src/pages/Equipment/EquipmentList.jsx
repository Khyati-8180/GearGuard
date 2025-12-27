import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import './Equipment.css';

const EquipmentList = () => {
    const { user } = useAuth();
    const [equipment, setEquipment] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');
    const [filterStatus, setFilterStatus] = useState('');

    useEffect(() => {
        fetchEquipment();
    }, [search, filterDepartment, filterStatus]);

    const fetchEquipment = async () => {
        try {
            const params = {};
            if (search) params.search = search;
            if (filterDepartment) params.department = filterDepartment;
            if (filterStatus) params.status = filterStatus;

            const response = await api.get('/equipment', { params });
            setEquipment(response.data.equipment);
        } catch (error) {
            console.error('Error fetching equipment:', error);
        } finally {
            setLoading(false);
        }
    };

    const canManageEquipment = user.role === 'Admin' || user.role === 'Manager';

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="equipment-page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>Equipment</h1>
                        <p className="text-secondary">Manage company assets and machinery</p>
                    </div>
                    {canManageEquipment && (
                        <Link to="/equipment/new" className="btn btn-primary">
                            ➕ Add Equipment
                        </Link>
                    )}
                </div>

                <div className="filters-section card">
                    <div className="filters-grid">
                        <div className="form-group">
                            <input
                                type="text"
                                className="form-input"
                                placeholder="🔍 Search by name or serial number..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Filter by department..."
                                value={filterDepartment}
                                onChange={(e) => setFilterDepartment(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <select
                                className="form-select"
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                            >
                                <option value="">All Status</option>
                                <option value="Active">Active</option>
                                <option value="Scrapped">Scrapped</option>
                            </select>
                        </div>
                    </div>
                </div>

                {equipment.length === 0 ? (
                    <div className="empty-state card">
                        <div className="empty-icon">📦</div>
                        <h3>No Equipment Found</h3>
                        <p>Start by adding your first equipment item</p>
                        {canManageEquipment && (
                            <Link to="/equipment/new" className="btn btn-primary mt-lg">
                                Add Equipment
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="equipment-grid">
                        {equipment.map((item, index) => (
                            <Link
                                key={item.id}
                                to={`/equipment/${item.id}`}
                                className="equipment-card card fade-in"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <div className="equipment-header">
                                    <h3>{item.name}</h3>
                                    <span className={`badge ${item.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>
                                        {item.status}
                                    </span>
                                </div>

                                <div className="equipment-details">
                                    <div className="detail-row">
                                        <span className="detail-label">Serial Number:</span>
                                        <span className="detail-value">{item.serialNumber}</span>
                                    </div>

                                    {item.category && (
                                        <div className="detail-row">
                                            <span className="detail-label">Category:</span>
                                            <span className="detail-value">{item.category}</span>
                                        </div>
                                    )}

                                    {item.department && (
                                        <div className="detail-row">
                                            <span className="detail-label">Department:</span>
                                            <span className="detail-value">{item.department}</span>
                                        </div>
                                    )}

                                    {item.physicalLocation && (
                                        <div className="detail-row">
                                            <span className="detail-label">Location:</span>
                                            <span className="detail-value">{item.physicalLocation}</span>
                                        </div>
                                    )}

                                    <div className="detail-row">
                                        <span className="detail-label">Maintenance Team:</span>
                                        <span className="detail-value badge badge-primary">
                                            {item.assignedTeam?.name}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default EquipmentList;
