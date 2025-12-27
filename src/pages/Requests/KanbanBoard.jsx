import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import api from '../../api/axios';
import './Kanban.css';

const RequestCard = ({ request, onStatusChange }) => {
    const [{ isDragging }, drag] = useDrag(() => ({
        type: 'REQUEST',
        item: { id: request.id, currentStatus: request.status },
        collect: (monitor) => ({
            isDragging: monitor.isDragging()
        })
    }));

    const isOverdue = request.scheduledDate && new Date(request.scheduledDate) < new Date() && request.status !== 'Repaired';

    return (
        <Link
            ref={drag}
            to={`/requests/${request.id}`}
            className={`kanban-card ${isDragging ? 'dragging' : ''} ${isOverdue ? 'overdue' : ''}`}
            style={{ opacity: isDragging ? 0.5 : 1 }}
        >
            <div className="card-header-row">
                <span className={`badge badge-sm ${request.requestType === 'Preventive' ? 'badge-primary' : 'badge-warning'}`}>
                    {request.requestType}
                </span>
                {isOverdue && <span className="overdue-badge">⚠️ Overdue</span>}
            </div>

            <h4 className="card-title">{request.subject}</h4>

            <div className="card-equipment">
                📦 {request.equipment?.name}
            </div>

            {request.assignedTechnician && (
                <div className="card-technician">
                    <div className="tech-avatar">
                        {request.assignedTechnician.firstName[0]}{request.assignedTechnician.lastName[0]}
                    </div>
                    <span>{request.assignedTechnician.firstName} {request.assignedTechnician.lastName}</span>
                </div>
            )}

            {request.scheduledDate && (
                <div className="card-date">
                    📅 {new Date(request.scheduledDate).toLocaleDateString()}
                </div>
            )}
        </Link>
    );
};

const KanbanColumn = ({ status, title, requests, onDrop }) => {
    const [{ isOver }, drop] = useDrop(() => ({
        accept: 'REQUEST',
        drop: (item) => onDrop(item.id, status),
        collect: (monitor) => ({
            isOver: monitor.isOver()
        })
    }));

    const getColumnColor = () => {
        switch (status) {
            case 'New': return 'var(--warning-500)';
            case 'In Progress': return 'var(--primary-500)';
            case 'Repaired': return 'var(--success-500)';
            case 'Scrap': return 'var(--danger-500)';
            default: return 'var(--text-secondary)';
        }
    };

    return (
        <div
            ref={drop}
            className={`kanban-column ${isOver ? 'drag-over' : ''}`}
            style={{ borderTopColor: getColumnColor() }}
        >
            <div className="column-header">
                <h3>{title}</h3>
                <span className="count-badge">{requests.length}</span>
            </div>

            <div className="column-content">
                {requests.length === 0 ? (
                    <div className="empty-column">
                        <p>No requests</p>
                    </div>
                ) : (
                    requests.map((request) => (
                        <RequestCard
                            key={request.id}
                            request={request}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

const KanbanBoard = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const response = await api.get('/requests');
            setRequests(response.data.requests);
        } catch (error) {
            console.error('Error fetching requests:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDrop = async (requestId, newStatus) => {
        try {
            await api.put(`/requests/${requestId}`, { status: newStatus });
            fetchRequests();
        } catch (error) {
            console.error('Error updating request:', error);
            alert('Failed to update request status');
        }
    };

    const getRequestsByStatus = (status) => {
        return requests.filter(r => r.status === status);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <DndProvider backend={HTML5Backend}>
            <div className="kanban-page">
                <div className="container-fluid">
                    <div className="page-header">
                        <div>
                            <h1>Kanban Board</h1>
                            <p className="text-secondary">Drag and drop requests to update their status</p>
                        </div>
                        <Link to="/requests/new" className="btn btn-primary">
                            ➕ New Request
                        </Link>
                    </div>

                    <div className="kanban-board">
                        <KanbanColumn
                            status="New"
                            title="📋 New"
                            requests={getRequestsByStatus('New')}
                            onDrop={handleDrop}
                        />
                        <KanbanColumn
                            status="In Progress"
                            title="🔧 In Progress"
                            requests={getRequestsByStatus('In Progress')}
                            onDrop={handleDrop}
                        />
                        <KanbanColumn
                            status="Repaired"
                            title="✅ Repaired"
                            requests={getRequestsByStatus('Repaired')}
                            onDrop={handleDrop}
                        />
                        <KanbanColumn
                            status="Scrap"
                            title="⚠️ Scrap"
                            requests={getRequestsByStatus('Scrap')}
                            onDrop={handleDrop}
                        />
                    </div>
                </div>
            </div>
        </DndProvider>
    );
};

export default KanbanBoard;
