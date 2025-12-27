import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import './Teams.css';

const TeamForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        description: ''
    });
    const [members, setMembers] = useState([]);
    const [availableTechnicians, setAvailableTechnicians] = useState([]);
    const [selectedTechnician, setSelectedTechnician] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (id) {
            fetchTeam();
        }
        fetchAvailableTechnicians();
    }, [id]);

    const fetchTeam = async () => {
        try {
            const response = await api.get(`/teams/${id}`);
            const team = response.data.team;
            setFormData({
                name: team.name,
                description: team.description || ''
            });
            setMembers(team.members || []);
        } catch (error) {
            console.error('Error fetching team:', error);
            setError('Failed to load team');
        }
    };

    const fetchAvailableTechnicians = async () => {
        try {
            const response = await api.get('/teams/available/technicians');
            setAvailableTechnicians(response.data.technicians);
        } catch (error) {
            console.error('Error fetching technicians:', error);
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
            if (id) {
                await api.put(`/teams/${id}`, formData);
            } else {
                await api.post('/teams', formData);
            }
            navigate('/teams');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save team');
        } finally {
            setLoading(false);
        }
    };

    const handleAddMember = async () => {
        if (!selectedTechnician || !id) return;

        try {
            await api.post(`/teams/${id}/members`, { userId: parseInt(selectedTechnician) });
            setSelectedTechnician('');
            fetchTeam();
            fetchAvailableTechnicians();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add member');
        }
    };

    const handleRemoveMember = async (userId) => {
        if (!id) return;

        try {
            await api.delete(`/teams/${id}/members/${userId}`);
            fetchTeam();
            fetchAvailableTechnicians();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to remove member');
        }
    };

    return (
        <div className="team-form-page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <Link to="/teams" className="back-link">← Back to Teams</Link>
                        <h1>{id ? 'Edit Team' : 'Create New Team'}</h1>
                    </div>
                </div>

                <div className="form-container card">
                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="name" className="form-label">Team Name *</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                className="form-input"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="e.g., Mechanics, Electricians, IT Support"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="description" className="form-label">Description</label>
                            <textarea
                                id="description"
                                name="description"
                                className="form-textarea"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Brief description of team responsibilities..."
                            />
                        </div>

                        <div className="form-actions">
                            <button type="button" onClick={() => navigate('/teams')} className="btn btn-secondary">
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Saving...' : (id ? 'Update Team' : 'Create Team')}
                            </button>
                        </div>
                    </form>

                    {id && (
                        <div className="team-members-section">
                            <h3>Team Members</h3>

                            <div className="add-member-section">
                                <select
                                    className="form-select"
                                    value={selectedTechnician}
                                    onChange={(e) => setSelectedTechnician(e.target.value)}
                                >
                                    <option value="">Select a user to add...</option>
                                    {availableTechnicians.map((tech) => (
                                        <option key={tech.id} value={tech.id}>
                                            {tech.firstName} {tech.lastName} - {tech.role} ({tech.email})
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={handleAddMember}
                                    disabled={!selectedTechnician}
                                >
                                    Add Member
                                </button>
                            </div>

                            <div className="members-list-section">
                                {members.length === 0 ? (
                                    <p className="text-secondary">No members in this team yet</p>
                                ) : (
                                    <div className="members-grid">
                                        {members.map((member) => (
                                            <div key={member.id} className="member-card">
                                                <div className="member-info">
                                                    <div className="member-avatar-large">
                                                        {member.firstName[0]}{member.lastName[0]}
                                                    </div>
                                                    <div>
                                                        <div className="member-name">{member.firstName} {member.lastName}</div>
                                                        <div className="member-email">{member.email}</div>
                                                        <span className="badge badge-secondary">{member.role}</span>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => handleRemoveMember(member.id)}
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TeamForm;
