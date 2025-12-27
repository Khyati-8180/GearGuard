import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import './Equipment.css';

const EquipmentForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [teams, setTeams] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        serialNumber: '',
        purchaseDate: '',
        warrantyInfo: '',
        physicalLocation: '',
        department: '',
        assignedEmployee: '',
        assignedTeamId: '',
        category: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchTeams();
        if (id) {
            fetchEquipment();
        }
    }, [id]);

    const fetchTeams = async () => {
        try {
            const response = await api.get('/teams');
            setTeams(response.data.teams);
        } catch (error) {
            console.error('Error fetching teams:', error);
        }
    };

    const fetchEquipment = async () => {
        try {
            const response = await api.get(`/equipment/${id}`);
            const equipment = response.data.equipment;
            setFormData({
                name: equipment.name,
                serialNumber: equipment.serialNumber,
                purchaseDate: equipment.purchaseDate || '',
                warrantyInfo: equipment.warrantyInfo || '',
                physicalLocation: equipment.physicalLocation || '',
                department: equipment.department || '',
                assignedEmployee: equipment.assignedEmployee || '',
                assignedTeamId: equipment.assignedTeamId,
                category: equipment.category || ''
            });
        } catch (error) {
            console.error('Error fetching equipment:', error);
            setError('Failed to load equipment');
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
            // Prepare data - exclude empty serial number for new equipment
            const submitData = { ...formData };
            if (!id && !submitData.serialNumber) {
                delete submitData.serialNumber;
            }

            if (id) {
                await api.put(`/equipment/${id}`, submitData);
            } else {
                await api.post('/equipment', submitData);
            }
            navigate('/equipment');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save equipment');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="equipment-form-page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <Link to="/equipment" className="back-link">← Back to Equipment</Link>
                        <h1>{id ? 'Edit Equipment' : 'Add New Equipment'}</h1>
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
                            <div className="form-group">
                                <label htmlFor="name" className="form-label">Equipment Name *</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    className="form-input"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="serialNumber" className="form-label">
                                    Serial Number {!id && '(Auto-generated)'}
                                </label>
                                <input
                                    type="text"
                                    id="serialNumber"
                                    name="serialNumber"
                                    className="form-input"
                                    value={formData.serialNumber}
                                    onChange={handleChange}
                                    placeholder={!id ? "Will be auto-generated (e.g., EQ-2025-0001)" : ""}
                                    readOnly={!id}
                                    style={!id ? { backgroundColor: 'var(--bg-elevated)', cursor: 'not-allowed' } : {}}
                                />
                                {!id && (
                                    <small className="form-help" style={{ color: 'var(--primary-400)' }}>
                                        ✨ Serial number will be automatically generated when you save
                                    </small>
                                )}
                            </div>

                            <div className="form-group">
                                <label htmlFor="category" className="form-label">Category</label>
                                <input
                                    type="text"
                                    id="category"
                                    name="category"
                                    className="form-input"
                                    value={formData.category}
                                    onChange={handleChange}
                                    placeholder="e.g., Machinery, Vehicles, IT Equipment"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="assignedTeamId" className="form-label">Assigned Team *</label>
                                <select
                                    id="assignedTeamId"
                                    name="assignedTeamId"
                                    className="form-select"
                                    value={formData.assignedTeamId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select a team</option>
                                    {teams.map((team) => (
                                        <option key={team.id} value={team.id}>
                                            {team.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="purchaseDate" className="form-label">Purchase Date</label>
                                <input
                                    type="date"
                                    id="purchaseDate"
                                    name="purchaseDate"
                                    className="form-input"
                                    value={formData.purchaseDate}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="physicalLocation" className="form-label">Physical Location</label>
                                <input
                                    type="text"
                                    id="physicalLocation"
                                    name="physicalLocation"
                                    className="form-input"
                                    value={formData.physicalLocation}
                                    onChange={handleChange}
                                    placeholder="e.g., Building A, Floor 2"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="department" className="form-label">Department</label>
                                <input
                                    type="text"
                                    id="department"
                                    name="department"
                                    className="form-input"
                                    value={formData.department}
                                    onChange={handleChange}
                                    placeholder="e.g., Production, IT, Logistics"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="assignedEmployee" className="form-label">Assigned Employee</label>
                                <input
                                    type="text"
                                    id="assignedEmployee"
                                    name="assignedEmployee"
                                    className="form-input"
                                    value={formData.assignedEmployee}
                                    onChange={handleChange}
                                    placeholder="Employee name"
                                />
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="warrantyInfo" className="form-label">Warranty Information</label>
                                <textarea
                                    id="warrantyInfo"
                                    name="warrantyInfo"
                                    className="form-textarea"
                                    value={formData.warrantyInfo}
                                    onChange={handleChange}
                                    placeholder="Warranty details, expiration date, coverage..."
                                />
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="button" onClick={() => navigate('/equipment')} className="btn btn-secondary">
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Saving...' : (id ? 'Update Equipment' : 'Add Equipment')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EquipmentForm;
