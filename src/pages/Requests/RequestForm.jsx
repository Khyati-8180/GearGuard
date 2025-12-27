import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import './Requests.css';

const RequestForm = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [equipment, setEquipment] = useState([]);
    const [technicians, setTechnicians] = useState([]);
    const [formData, setFormData] = useState({
        subject: '',
        description: '',
        requestType: 'Corrective',
        equipmentId: '',
        scheduledDate: '',
        assignedTechnicianId: ''
    });
    const [autoFilledData, setAutoFilledData] = useState({
        category: '',
        teamName: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchEquipment();
    }, []);

    const fetchEquipment = async () => {
        try {
            const response = await api.get('/equipment', { params: { status: 'Active' } });
            setEquipment(response.data.equipment);
        } catch (error) {
            console.error('Error fetching equipment:', error);
        }
    };

    const handleEquipmentChange = async (equipmentId) => {
        setFormData({ ...formData, equipmentId, assignedTechnicianId: '' });

        if (!equipmentId) {
            setAutoFilledData({ category: '', teamName: '' });
            setTechnicians([]);
            return;
        }

        // Find selected equipment to show auto-filled data
        const selectedEquipment = equipment.find(e => e.id === parseInt(equipmentId));
        if (selectedEquipment) {
            setAutoFilledData({
                category: selectedEquipment.category || 'N/A',
                teamName: selectedEquipment.assignedTeam?.name || 'N/A'
            });

            // Fetch technicians from the equipment's team
            try {
                const response = await api.get(`/teams/${selectedEquipment.assignedTeamId}`);
                setTechnicians(response.data.team.members || []);
            } catch (error) {
                console.error('Error fetching team members:', error);
            }
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Prepare data - convert IDs to integers and remove empty values
            const submitData = {
                subject: formData.subject,
                description: formData.description,
                requestType: formData.requestType,
                equipmentId: parseInt(formData.equipmentId),
                scheduledDate: formData.scheduledDate || undefined
            };

            // Only add assignedTechnicianId if it's not empty
            if (formData.assignedTechnicianId) {
                submitData.assignedTechnicianId = parseInt(formData.assignedTechnicianId);
            }

            await api.post('/requests', submitData);
            navigate('/requests/kanban');
        } catch (err) {
            console.error('Create request error:', err);
            setError(err.response?.data?.message || 'Failed to create request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="request-form-page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <Link to="/requests/kanban" className="back-link">← Back to Kanban</Link>
                        <h1>Create Maintenance Request</h1>
                    </div>
                </div>

                <div className="form-container card">
                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-grid">
                            <div className="form-group full-width">
                                <label htmlFor="subject" className="form-label">Subject *</label>
                                <input
                                    type="text"
                                    id="subject"
                                    name="subject"
                                    className="form-input"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    required
                                    placeholder="Brief description of the issue"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="requestType" className="form-label">Request Type *</label>
                                <select
                                    id="requestType"
                                    name="requestType"
                                    className="form-select"
                                    value={formData.requestType}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="Corrective">Corrective (Breakdown)</option>
                                    <option value="Preventive">Preventive (Scheduled)</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="equipmentId" className="form-label">Equipment *</label>
                                <select
                                    id="equipmentId"
                                    name="equipmentId"
                                    className="form-select"
                                    value={formData.equipmentId}
                                    onChange={(e) => handleEquipmentChange(e.target.value)}
                                    required
                                >
                                    <option value="">Select equipment...</option>
                                    {equipment.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name} ({item.serialNumber})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {formData.equipmentId && (
                                <>
                                    <div className="form-group">
                                        <label className="form-label">Equipment Category (Auto-filled)</label>
                                        <div className="auto-filled-field">
                                            📦 {autoFilledData.category}
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Assigned Team (Auto-filled)</label>
                                        <div className="auto-filled-field">
                                            👥 {autoFilledData.teamName}
                                        </div>
                                    </div>
                                </>
                            )}

                            {formData.requestType === 'Preventive' && (
                                <div className="form-group">
                                    <label htmlFor="scheduledDate" className="form-label">Scheduled Date *</label>
                                    <input
                                        type="datetime-local"
                                        id="scheduledDate"
                                        name="scheduledDate"
                                        className="form-input"
                                        value={formData.scheduledDate}
                                        onChange={handleChange}
                                        required={formData.requestType === 'Preventive'}
                                    />
                                </div>
                            )}

                            {technicians.length > 0 && (
                                <div className="form-group">
                                    <label htmlFor="assignedTechnicianId" className="form-label">Assign Technician (Optional)</label>
                                    <select
                                        id="assignedTechnicianId"
                                        name="assignedTechnicianId"
                                        className="form-select"
                                        value={formData.assignedTechnicianId}
                                        onChange={handleChange}
                                    >
                                        <option value="">Assign later...</option>
                                        {technicians.map((tech) => (
                                            <option key={tech.id} value={tech.id}>
                                                {tech.firstName} {tech.lastName}
                                            </option>
                                        ))}
                                    </select>
                                    <small className="form-help">Only technicians from the equipment's team can be assigned</small>
                                </div>
                            )}

                            <div className="form-group full-width">
                                <label htmlFor="description" className="form-label">Description</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    className="form-textarea"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Detailed description of the maintenance work needed..."
                                />
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="button" onClick={() => navigate('/requests/kanban')} className="btn btn-secondary">
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Creating...' : 'Create Request'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default RequestForm;
