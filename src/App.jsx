import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import EquipmentList from './pages/Equipment/EquipmentList';
import EquipmentForm from './pages/Equipment/EquipmentForm';
import EquipmentDetail from './pages/Equipment/EquipmentDetail';
import TeamList from './pages/Teams/TeamList';
import TeamForm from './pages/Teams/TeamForm';
import RequestForm from './pages/Requests/RequestForm';
import KanbanBoard from './pages/Requests/KanbanBoard';
import CalendarView from './pages/Requests/CalendarView';
import RequestDetail from './pages/Requests/RequestDetail';

function App() {
    const { loading } = useAuth();

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <>
            <Navbar />
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route path="/dashboard" element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                } />

                <Route path="/equipment" element={
                    <ProtectedRoute>
                        <EquipmentList />
                    </ProtectedRoute>
                } />

                <Route path="/equipment/new" element={
                    <ProtectedRoute roles={['Admin', 'Manager']}>
                        <EquipmentForm />
                    </ProtectedRoute>
                } />

                <Route path="/equipment/:id" element={
                    <ProtectedRoute>
                        <EquipmentDetail />
                    </ProtectedRoute>
                } />

                <Route path="/equipment/:id/edit" element={
                    <ProtectedRoute roles={['Admin', 'Manager']}>
                        <EquipmentForm />
                    </ProtectedRoute>
                } />

                <Route path="/teams" element={
                    <ProtectedRoute roles={['Admin', 'Manager']}>
                        <TeamList />
                    </ProtectedRoute>
                } />

                <Route path="/teams/new" element={
                    <ProtectedRoute roles={['Admin', 'Manager']}>
                        <TeamForm />
                    </ProtectedRoute>
                } />

                <Route path="/teams/:id/edit" element={
                    <ProtectedRoute roles={['Admin', 'Manager']}>
                        <TeamForm />
                    </ProtectedRoute>
                } />

                <Route path="/requests/new" element={
                    <ProtectedRoute>
                        <RequestForm />
                    </ProtectedRoute>
                } />

                <Route path="/requests/kanban" element={
                    <ProtectedRoute>
                        <KanbanBoard />
                    </ProtectedRoute>
                } />

                <Route path="/requests/calendar" element={
                    <ProtectedRoute>
                        <CalendarView />
                    </ProtectedRoute>
                } />

                <Route path="/requests/:id" element={
                    <ProtectedRoute>
                        <RequestDetail />
                    </ProtectedRoute>
                } />

                <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Routes>
        </>
    );
}

export default App;
