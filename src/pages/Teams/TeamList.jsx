import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import './Teams.css';

const TeamList = () => {
    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTeams();
    }, []);

    const fetchTeams = async () => {
        try {
            const response = await api.get('/teams');
            setTeams(response.data.teams);
        } catch (error) {
            console.error('Error fetching teams:', error);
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
        <div className="teams-page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>Maintenance Teams</h1>
                        <p className="text-secondary">Organize technicians into specialized teams</p>
                    </div>
                    <Link to="/teams/new" className="btn btn-primary">
                        ➕ Create Team
                    </Link>
                </div>

                {teams.length === 0 ? (
                    <div className="empty-state card">
                        <div className="empty-icon">👥</div>
                        <h3>No Teams Found</h3>
                        <p>Create your first maintenance team to get started</p>
                        <Link to="/teams/new" className="btn btn-primary mt-lg">
                            Create Team
                        </Link>
                    </div>
                ) : (
                    <div className="teams-grid">
                        {teams.map((team, index) => (
                            <Link
                                key={team.id}
                                to={`/teams/${team.id}/edit`}
                                className="team-card card fade-in"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <div className="team-header">
                                    <div className="team-icon">👥</div>
                                    <h3>{team.name}</h3>
                                </div>

                                {team.description && (
                                    <p className="team-description">{team.description}</p>
                                )}

                                <div className="team-stats">
                                    <div className="stat-item">
                                        <span className="stat-value">{team.members?.length || 0}</span>
                                        <span className="stat-label">Members</span>
                                    </div>
                                </div>

                                {team.members && team.members.length > 0 && (
                                    <div className="team-members">
                                        <div className="members-label">Team Members:</div>
                                        <div className="members-list">
                                            {team.members.slice(0, 3).map((member) => (
                                                <div key={member.id} className="member-avatar" title={`${member.firstName} ${member.lastName}`}>
                                                    {member.firstName[0]}{member.lastName[0]}
                                                </div>
                                            ))}
                                            {team.members.length > 3 && (
                                                <div className="member-avatar more">+{team.members.length - 3}</div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TeamList;
