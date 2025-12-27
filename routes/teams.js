import express from 'express';
import { MaintenanceTeam, User } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Get all teams
router.get('/', authenticate, async (req, res) => {
    try {
        const teams = await MaintenanceTeam.findAll({
            include: [
                {
                    association: 'members',
                    attributes: ['id', 'firstName', 'lastName', 'email', 'role'],
                    required: false
                }
            ],
            order: [['name', 'ASC']]
        });

        res.json({ teams });
    } catch (error) {
        console.error('Get teams error:', error);
        res.status(500).json({ message: 'Error fetching teams', error: error.message });
    }
});

// Get single team by ID
router.get('/:id', authenticate, async (req, res) => {
    try {
        const team = await MaintenanceTeam.findByPk(req.params.id, {
            include: [
                {
                    association: 'members',
                    attributes: ['id', 'firstName', 'lastName', 'email', 'role']
                }
            ]
        });

        if (!team) {
            return res.status(404).json({ message: 'Team not found' });
        }

        res.json({ team });
    } catch (error) {
        console.error('Get team error:', error);
        res.status(500).json({ message: 'Error fetching team', error: error.message });
    }
});

// Create new team (Admin, Manager only)
router.post('/', authenticate, authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Team name is required' });
        }

        const team = await MaintenanceTeam.create({
            name,
            description
        });

        res.status(201).json({
            message: 'Team created successfully',
            team
        });
    } catch (error) {
        console.error('Create team error:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ message: 'Team with this name already exists' });
        }

        res.status(500).json({ message: 'Error creating team', error: error.message });
    }
});

// Update team (Admin, Manager only)
router.put('/:id', authenticate, authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const team = await MaintenanceTeam.findByPk(req.params.id);

        if (!team) {
            return res.status(404).json({ message: 'Team not found' });
        }

        const { name, description } = req.body;

        await team.update({
            name: name || team.name,
            description: description !== undefined ? description : team.description
        });

        res.json({
            message: 'Team updated successfully',
            team
        });
    } catch (error) {
        console.error('Update team error:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ message: 'Team with this name already exists' });
        }

        res.status(500).json({ message: 'Error updating team', error: error.message });
    }
});

// Add member to team (Admin, Manager only)
router.post('/:id/members', authenticate, authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({ message: 'User ID is required' });
        }

        const team = await MaintenanceTeam.findByPk(req.params.id);
        if (!team) {
            return res.status(404).json({ message: 'Team not found' });
        }

        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update user's team
        await user.update({ teamId: team.id });

        // Fetch updated team with members
        const updatedTeam = await MaintenanceTeam.findByPk(team.id, {
            include: [
                {
                    association: 'members',
                    attributes: ['id', 'firstName', 'lastName', 'email', 'role']
                }
            ]
        });

        res.json({
            message: 'Member added to team successfully',
            team: updatedTeam
        });
    } catch (error) {
        console.error('Add member error:', error);
        res.status(500).json({ message: 'Error adding member to team', error: error.message });
    }
});

// Remove member from team (Admin, Manager only)
router.delete('/:id/members/:userId', authenticate, authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const team = await MaintenanceTeam.findByPk(req.params.id);
        if (!team) {
            return res.status(404).json({ message: 'Team not found' });
        }

        const user = await User.findByPk(req.params.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.teamId !== team.id) {
            return res.status(400).json({ message: 'User is not a member of this team' });
        }

        // Remove user from team
        await user.update({ teamId: null });

        // Fetch updated team with members
        const updatedTeam = await MaintenanceTeam.findByPk(team.id, {
            include: [
                {
                    association: 'members',
                    attributes: ['id', 'firstName', 'lastName', 'email', 'role']
                }
            ]
        });

        res.json({
            message: 'Member removed from team successfully',
            team: updatedTeam
        });
    } catch (error) {
        console.error('Remove member error:', error);
        res.status(500).json({ message: 'Error removing member from team', error: error.message });
    }
});

// Delete team (Admin only)
router.delete('/:id', authenticate, authorize('Admin'), async (req, res) => {
    try {
        const team = await MaintenanceTeam.findByPk(req.params.id);

        if (!team) {
            return res.status(404).json({ message: 'Team not found' });
        }

        // Check if team has members
        const memberCount = await User.count({ where: { teamId: req.params.id } });
        if (memberCount > 0) {
            return res.status(400).json({
                message: 'Cannot delete team with members. Remove all members first.'
            });
        }

        await team.destroy();

        res.json({ message: 'Team deleted successfully' });
    } catch (error) {
        console.error('Delete team error:', error);
        res.status(500).json({ message: 'Error deleting team', error: error.message });
    }
});

// Get available technicians (not in any team)
router.get('/available/technicians', authenticate, authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const technicians = await User.findAll({
            where: {
                teamId: null
            },
            attributes: ['id', 'firstName', 'lastName', 'email', 'role'],
            order: [['firstName', 'ASC']]
        });

        res.json({ technicians });
    } catch (error) {
        console.error('Get available technicians error:', error);
        res.status(500).json({ message: 'Error fetching technicians', error: error.message });
    }
});

export default router;
