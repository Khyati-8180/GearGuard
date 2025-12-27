import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import './Calendar.css';

const CalendarView = () => {
    const [requests, setRequests] = useState([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const response = await api.get('/requests', {
                params: { requestType: 'Preventive' }
            });
            setRequests(response.data.requests.filter(r => r.scheduledDate));
        } catch (error) {
            console.error('Error fetching requests:', error);
        } finally {
            setLoading(false);
        }
    };

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        return { daysInMonth, startingDayOfWeek, year, month };
    };

    const getRequestsForDate = (date) => {
        return requests.filter(req => {
            const reqDate = new Date(req.scheduledDate);
            return reqDate.toDateString() === date.toDateString();
        });
    };

    const previousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
    };

    const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentDate);
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="calendar-page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>Preventive Maintenance Calendar</h1>
                        <p className="text-secondary">Schedule and view preventive maintenance tasks</p>
                    </div>
                    <Link to="/requests/new" className="btn btn-primary">
                        ➕ Schedule Maintenance
                    </Link>
                </div>

                <div className="calendar-container card">
                    <div className="calendar-header">
                        <button onClick={previousMonth} className="btn btn-secondary">
                            ← Previous
                        </button>
                        <h2>{monthNames[month]} {year}</h2>
                        <button onClick={nextMonth} className="btn btn-secondary">
                            Next →
                        </button>
                    </div>

                    <div className="calendar-grid">
                        {dayNames.map(day => (
                            <div key={day} className="calendar-day-name">
                                {day}
                            </div>
                        ))}

                        {[...Array(startingDayOfWeek)].map((_, i) => (
                            <div key={`empty-${i}`} className="calendar-day empty"></div>
                        ))}

                        {[...Array(daysInMonth)].map((_, i) => {
                            const day = i + 1;
                            const date = new Date(year, month, day);
                            const dayRequests = getRequestsForDate(date);
                            const isToday = date.toDateString() === new Date().toDateString();

                            return (
                                <div
                                    key={day}
                                    className={`calendar-day ${isToday ? 'today' : ''} ${dayRequests.length > 0 ? 'has-events' : ''}`}
                                >
                                    <div className="day-number">{day}</div>
                                    <div className="day-events">
                                        {dayRequests.map(req => (
                                            <Link
                                                key={req.id}
                                                to={`/requests/${req.id}`}
                                                className={`event-item ${req.status === 'New' ? 'status-new' :
                                                        req.status === 'In Progress' ? 'status-progress' :
                                                            req.status === 'Repaired' ? 'status-repaired' :
                                                                'status-scrap'
                                                    }`}
                                                title={req.subject}
                                            >
                                                <span className="event-text">{req.subject}</span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="legend card">
                    <h3>Status Legend</h3>
                    <div className="legend-items">
                        <div className="legend-item">
                            <span className="legend-color status-new"></span>
                            <span>New</span>
                        </div>
                        <div className="legend-item">
                            <span className="legend-color status-progress"></span>
                            <span>In Progress</span>
                        </div>
                        <div className="legend-item">
                            <span className="legend-color status-repaired"></span>
                            <span>Repaired</span>
                        </div>
                        <div className="legend-item">
                            <span className="legend-color status-scrap"></span>
                            <span>Scrap</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CalendarView;
