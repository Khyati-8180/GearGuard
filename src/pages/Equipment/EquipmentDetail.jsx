import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import './Equipment.css';

const EquipmentDetail = () => {
    const { id } = useParams();
    const [equipment, setEquipment] = useState(null);
    const [requests, setRequests] = useState([]);
    const [openCount, setOpenCount] = useState(0);
    const [showRequests, setShowRequests] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchEquipment();
    }, [id]);

    const fetchEquipment = async () => {
        try {
            const [equipmentRes, requestsRes] = await Promise.all([
                api.get(`/equipment/${id}`),
                api.get(`/equipment/${id}/requests`)
            ]);

            setEquipment(equipmentRes.data.equipment);
            setRequests(requestsRes.data.requests);
            setOpenCount(requestsRes.data.openCount);
        } catch (error) {
            console.error('Error fetching equipment:', error);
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

    if (!equipment) {
        return (
            <div className="container" style={{ marginTop: '2rem' }}>
                <div className="card">
                    <h2>Equipment not found</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="equipment-detail-page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <Link to="/equipment" className="back-link">← Back to Equipment</Link>
                        <h1>{equipment.name}</h1>
                        <p className="text-secondary">Serial: {equipment.serialNumber}</p>
                    </div>
                    <span className={`badge badge-lg ${equipment.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>
                        {equipment.status}
                    </span>
                </div>

                <div className="detail-grid">
                    <div className="card">
                        <h3 className="card-title">Equipment Information</h3>
                        <div className="info-grid">
                            <div className="info-item">
                                <span className="info-label">Serial Number</span>
                                <span className="info-value">{equipment.serialNumber}</span>
                            </div>

                            {equipment.category && (
                                <div className="info-item">
                                    <span className="info-label">Category</span>
                                    <span className="info-value">{equipment.category}</span>
                                </div>
                            )}

                            {equipment.purchaseDate && (
                                <div className="info-item">
                                    <span className="info-label">Purchase Date</span>
                                    <span className="info-value">{new Date(equipment.purchaseDate).toLocaleDateString()}</span>
                                </div>
                            )}

                            {equipment.physicalLocation && (
                                <div className="info-item">
                                    <span className="info-label">Location</span>
                                    <span className="info-value">{equipment.physicalLocation}</span>
                                </div>
                            )}

                            {equipment.department && (
                                <div className="info-item">
                                    <span className="info-label">Department</span>
                                    <span className="info-value">{equipment.department}</span>
                                </div>
                            )}

                            {equipment.assignedEmployee && (
                                <div className="info-item">
                                    <span className="info-label">Assigned Employee</span>
                                    <span className="info-value">{equipment.assignedEmployee}</span>
                                </div>
                            )}

                            <div className="info-item">
                                <span className="info-label">Maintenance Team</span>
                                <span className="info-value badge badge-primary">{equipment.assignedTeam?.name}</span>
                            </div>

                            {equipment.warrantyInfo && (
                                <div className="info-item full-width">
                                    <span className="info-label">Warranty Information</span>
                                    <span className="info-value">{equipment.warrantyInfo}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="card">
                        <div className="smart-button-section">
                            <h3 className="card-title">Maintenance Requests</h3>
                            <button
                                onClick={() => setShowRequests(!showRequests)}
                                className="btn btn-primary smart-button"
                            >
                                🔧 View Requests
                                {openCount > 0 && (
                                    <span className="badge badge-danger badge-count">{openCount}</span>
                                )}
                            </button>
                        </div>

                        {showRequests && (
                            <div className="requests-list">
                                {requests.length === 0 ? (
                                    <p className="text-secondary">No maintenance requests for this equipment</p>
                                ) : (
                                    requests.map((request) => (
                                        <Link
                                            key={request.id}
                                            to={`/requests/${request.id}`}
                                            className="request-item"
                                        >
                                            <div className="request-header">
                                                <span className="request-subject">{request.subject}</span>
                                                <span className={`badge badge-sm ${request.status === 'New' ? 'badge-warning' :
                                                        request.status === 'In Progress' ? 'badge-primary' :
                                                            request.status === 'Repaired' ? 'badge-success' :
                                                                'badge-danger'
                                                    }`}>
                                                    {request.status}
                                                </span>
                                            </div>
                                            <div className="request-meta">
                                                <span className="text-sm text-secondary">
                                                    {request.requestType} • {new Date(request.createdAt).toLocaleDateString()}
                                                </span>
                                                {request.assignedTechnician && (
                                                    <span className="text-sm text-secondary">
                                                        👤 {request.assignedTechnician.firstName} {request.assignedTechnician.lastName}
                                                    </span>
                                                )}
                                            </div>
                                        </Link>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EquipmentDetail;
