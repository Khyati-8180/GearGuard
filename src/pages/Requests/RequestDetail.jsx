import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import './RequestDetail.css';

const RequestDetail = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchRequest();
    }, [id]);

    const fetchRequest = async () => {
        try {
            const response = await api.get(`/requests/${id}`);
            setRequest(response.data.request);
        } catch (error) {
            console.error('Error fetching request:', error);
            setError('Failed to load request');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (newStatus) => {
        if (!window.confirm(`Change status to "${newStatus}"?`)) return;

        setUpdating(true);
        try {
            await api.put(`/requests/${id}`, { status: newStatus });
            fetchRequest();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update status');
        } finally {
            setUpdating(false);
        }
    };

    const handleAssignSelf = async () => {
        setUpdating(true);
        try {
            await api.post(`/requests/${id}/assign`, { userId: user.id });
            fetchRequest();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to assign request');
        } finally {
            setUpdating(false);
        }
    };

    const canEdit = user.role === 'Admin' || user.role === 'Manager';
    const canAssignSelf = (user.role === 'Technician' || user.role === 'Manager') &&
        request?.assignedTeam?.id === user.teamId;

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    if (error || !request) {
        return (
            <div className="container" style={{ marginTop: '2rem' }}>
                <div className="card">
                    <h2>{error || 'Request not found'}</h2>
                    <Link to="/requests/kanban" className="btn btn-primary">
                        Back to Kanban
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="request-detail-page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <Link to="/requests/kanban" className="back-link">← Back to Kanban</Link>
                        <h1>{request.subject}</h1>
                        <div className="header-badges">
                            <span className={`badge ${request.requestType === 'Preventive' ? 'badge-primary' : 'badge-warning'
                                }`}>
                                {request.requestType}
                            </span>
                            <span className={`badge ${request.status === 'New' ? 'badge-warning' :
                                    request.status === 'In Progress' ? 'badge-primary' :
                                        request.status === 'Repaired' ? 'badge-success' :
                                            'badge-danger'
                                }`}>
                                {request.status}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="detail-grid">
                    <div className="main-content">
                        <div className="card">
                            <h3 className="card-title">Request Information</h3>

                            <div className="info-grid">
                                <div className="info-item">
                                    <span className="info-label">Equipment</span>
                                    <Link to={`/equipment/${request.equipment?.id}`} className="info-link">
                                        📦 {request.equipment?.name} ({request.equipment?.serialNumber})
                                    </Link>
                                </div>

                                {request.equipmentCategory && (
                                    <div className="info-item">
                                        <span className="info-label">Category</span>
                                        <span className="info-value">{request.equipmentCategory}</span>
                                    </div>
                                )}

                                <div className="info-item">
                                    <span className="info-label">Assigned Team</span>
                                    <span className="info-value badge badge-primary">
                                        {request.assignedTeam?.name}
                                    </span>
                                </div>

                                {request.assignedTechnician && (
                                    <div className="info-item">
                                        <span className="info-label">Assigned Technician</span>
                                        <span className="info-value">
                                            👤 {request.assignedTechnician.firstName} {request.assignedTechnician.lastName}
                                        </span>
                                    </div>
                                )}

                                {request.scheduledDate && (
                                    <div className="info-item">
                                        <span className="info-label">Scheduled Date</span>
                                        <span className="info-value">
                                            📅 {new Date(request.scheduledDate).toLocaleString()}
                                        </span>
                                    </div>
                                )}

                                {request.hoursSpent && (
                                    <div className="info-item">
                                        <span className="info-label">Hours Spent</span>
                                        <span className="info-value">⏱️ {request.hoursSpent} hours</span>
                                    </div>
                                )}

                                <div className="info-item">
                                    <span className="info-label">Created By</span>
                                    <span className="info-value">
                                        {request.createdBy?.firstName} {request.createdBy?.lastName}
                                    </span>
                                </div>

                                <div className="info-item">
                                    <span className="info-label">Created At</span>
                                    <span className="info-value">
                                        {new Date(request.createdAt).toLocaleString()}
                                    </span>
                                </div>

                                {request.description && (
                                    <div className="info-item full-width">
                                        <span className="info-label">Description</span>
                                        <p className="info-description">{request.description}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="sidebar">
                        <div className="card">
                            <h3 className="card-title">Actions</h3>

                            {!request.assignedTechnician && canAssignSelf && (
                                <button
                                    onClick={handleAssignSelf}
                                    className="btn btn-primary btn-block"
                                    disabled={updating}
                                >
                                    🙋 Assign to Me
                                </button>
                            )}

                            {request.status === 'New' && (
                                <button
                                    onClick={() => handleStatusChange('In Progress')}
                                    className="btn btn-primary btn-block"
                                    disabled={updating}
                                >
                                    ▶️ Start Work
                                </button>
                            )}

                            {request.status === 'In Progress' && (
                                <>
                                    <button
                                        onClick={() => handleStatusChange('Repaired')}
                                        className="btn btn-success btn-block"
                                        disabled={updating}
                                    >
                                        ✅ Mark as Repaired
                                    </button>
                                    <button
                                        onClick={() => handleStatusChange('Scrap')}
                                        className="btn btn-danger btn-block"
                                        disabled={updating}
                                    >
                                        ⚠️ Mark as Scrap
                                    </button>
                                </>
                            )}

                            {canEdit && (
                                <Link
                                    to={`/requests/${id}/edit`}
                                    className="btn btn-secondary btn-block"
                                >
                                    ✏️ Edit Request
                                </Link>
                            )}

                            <Link
                                to="/requests/kanban"
                                className="btn btn-secondary btn-block"
                            >
                                📋 Back to Kanban
                            </Link>
                        </div>

                        {request.status === 'Scrap' && (
                            <div className="card alert-card">
                                <h4>⚠️ Equipment Scrapped</h4>
                                <p className="text-sm">
                                    This request has been marked as scrap. The equipment status has been updated to "Scrapped".
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RequestDetail;
