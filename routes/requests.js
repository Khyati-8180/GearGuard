import express from 'express';
import { MaintenanceRequest, Equipment, MaintenanceTeam, User } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Op } from 'sequelize';

const router = express.Router();

// Get all maintenance requests
router.get('/', authenticate, async (req, res) => {
    try {
        const { status, requestType, teamId, technicianId } = req.query;

        const where = {};

        if (status) {
            where.status = status;
        }

        if (requestType) {
            where.requestType = requestType;
        }

        if (teamId) {
            where.assignedTeamId = teamId;
        }

        if (technicianId) {
            where.assignedTechnicianId = technicianId;
        }

        // If user is a technician, only show requests from their team
        if (req.user.role === 'Technician' && req.user.teamId) {
            where.assignedTeamId = req.user.teamId;
        }

        const requests = await MaintenanceRequest.findAll({
            where,
            include: [
                {
                    association: 'equipment',
                    attributes: ['id', 'name', 'serialNumber', 'category']
                },
                {
                    association: 'assignedTeam',
                    attributes: ['id', 'name']
                },
                {
                    association: 'assignedTechnician',
                    attributes: ['id', 'firstName', 'lastName', 'email']
                },
                {
                    association: 'createdBy',
                    attributes: ['id', 'firstName', 'lastName', 'email']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.json({ requests });
    } catch (error) {
        console.error('Get requests error:', error);
        res.status(500).json({ message: 'Error fetching requests', error: error.message });
    }
});

// Get single request by ID
router.get('/:id', authenticate, async (req, res) => {
    try {
        const request = await MaintenanceRequest.findByPk(req.params.id, {
            include: [
                {
                    association: 'equipment',
                    attributes: ['id', 'name', 'serialNumber', 'category', 'status']
                },
                {
                    association: 'assignedTeam',
                    attributes: ['id', 'name'],
                    include: [
                        {
                            association: 'members',
                            attributes: ['id', 'firstName', 'lastName', 'email']
                        }
                    ]
                },
                {
                    association: 'assignedTechnician',
                    attributes: ['id', 'firstName', 'lastName', 'email']
                },
                {
                    association: 'createdBy',
                    attributes: ['id', 'firstName', 'lastName', 'email']
                }
            ]
        });

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        res.json({ request });
    } catch (error) {
        console.error('Get request error:', error);
        res.status(500).json({ message: 'Error fetching request', error: error.message });
    }
});

// Create new maintenance request
router.post('/', authenticate, async (req, res) => {
    try {
        const {
            subject,
            description,
            requestType,
            equipmentId,
            scheduledDate,
            assignedTechnicianId
        } = req.body;

        // Validate required fields
        if (!subject || !requestType || !equipmentId) {
            return res.status(400).json({
                message: 'Subject, request type, and equipment are required'
            });
        }

        // Validate request type
        if (!['Corrective', 'Preventive'].includes(requestType)) {
            return res.status(400).json({
                message: 'Request type must be either Corrective or Preventive'
            });
        }

        // Validate scheduled date for Preventive maintenance
        if (requestType === 'Preventive' && !scheduledDate) {
            return res.status(400).json({
                message: 'Scheduled date is required for Preventive maintenance'
            });
        }

        // Get equipment to auto-fill category and team
        const equipment = await Equipment.findByPk(equipmentId, {
            include: [
                {
                    association: 'assignedTeam',
                    attributes: ['id', 'name']
                }
            ]
        });

        if (!equipment) {
            return res.status(404).json({ message: 'Equipment not found' });
        }

        // Auto-fill equipment category and assigned team
        const equipmentCategory = equipment.category;
        const assignedTeamId = equipment.assignedTeamId;

        // If technician is assigned, validate they are part of the team
        if (assignedTechnicianId) {
            const technician = await User.findByPk(assignedTechnicianId);

            if (!technician) {
                return res.status(404).json({ message: 'Technician not found' });
            }

            if (technician.teamId !== assignedTeamId) {
                return res.status(400).json({
                    message: 'Assigned technician must be a member of the equipment\'s maintenance team'
                });
            }
        }

        // Create request
        const request = await MaintenanceRequest.create({
            subject,
            description,
            requestType,
            equipmentId,
            equipmentCategory,
            assignedTeamId,
            assignedTechnicianId,
            scheduledDate: scheduledDate || null,
            createdById: req.user.id,
            status: 'New'
        });

        // Fetch created request with associations
        const createdRequest = await MaintenanceRequest.findByPk(request.id, {
            include: [
                {
                    association: 'equipment',
                    attributes: ['id', 'name', 'serialNumber', 'category']
                },
                {
                    association: 'assignedTeam',
                    attributes: ['id', 'name']
                },
                {
                    association: 'assignedTechnician',
                    attributes: ['id', 'firstName', 'lastName', 'email']
                },
                {
                    association: 'createdBy',
                    attributes: ['id', 'firstName', 'lastName', 'email']
                }
            ]
        });

        res.status(201).json({
            message: 'Maintenance request created successfully',
            request: createdRequest
        });
    } catch (error) {
        console.error('Create request error:', error);
        res.status(500).json({ message: 'Error creating request', error: error.message });
    }
});

// Update maintenance request
router.put('/:id', authenticate, async (req, res) => {
    try {
        const request = await MaintenanceRequest.findByPk(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Technicians can only update requests from their team
        if (req.user.role === 'Technician' && req.user.teamId !== request.assignedTeamId) {
            return res.status(403).json({
                message: 'You can only update requests assigned to your team'
            });
        }

        const {
            subject,
            description,
            scheduledDate,
            assignedTechnicianId,
            hoursSpent,
            status
        } = req.body;

        // If technician is being assigned, validate they are part of the team
        if (assignedTechnicianId && assignedTechnicianId !== request.assignedTechnicianId) {
            const technician = await User.findByPk(assignedTechnicianId);

            if (!technician) {
                return res.status(404).json({ message: 'Technician not found' });
            }

            if (technician.teamId !== request.assignedTeamId) {
                return res.status(400).json({
                    message: 'Assigned technician must be a member of the request\'s maintenance team'
                });
            }
        }

        // Update request
        await request.update({
            subject: subject || request.subject,
            description: description !== undefined ? description : request.description,
            scheduledDate: scheduledDate !== undefined ? scheduledDate : request.scheduledDate,
            assignedTechnicianId: assignedTechnicianId !== undefined ? assignedTechnicianId : request.assignedTechnicianId,
            hoursSpent: hoursSpent !== undefined ? hoursSpent : request.hoursSpent,
            status: status || request.status
        });

        // Fetch updated request with associations
        const updatedRequest = await MaintenanceRequest.findByPk(request.id, {
            include: [
                {
                    association: 'equipment',
                    attributes: ['id', 'name', 'serialNumber', 'category', 'status']
                },
                {
                    association: 'assignedTeam',
                    attributes: ['id', 'name']
                },
                {
                    association: 'assignedTechnician',
                    attributes: ['id', 'firstName', 'lastName', 'email']
                },
                {
                    association: 'createdBy',
                    attributes: ['id', 'firstName', 'lastName', 'email']
                }
            ]
        });

        res.json({
            message: 'Request updated successfully',
            request: updatedRequest
        });
    } catch (error) {
        console.error('Update request error:', error);
        res.status(500).json({ message: 'Error updating request', error: error.message });
    }
});

// Assign technician to request (self-assignment or manager assignment)
router.post('/:id/assign', authenticate, async (req, res) => {
    try {
        const request = await MaintenanceRequest.findByPk(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        const { technicianId } = req.body;

        // If no technicianId provided, assume self-assignment
        const assigneeId = technicianId || req.user.id;

        // Get technician
        const technician = await User.findByPk(assigneeId);

        if (!technician) {
            return res.status(404).json({ message: 'Technician not found' });
        }

        // Validate technician is part of the request's team
        if (technician.teamId !== request.assignedTeamId) {
            return res.status(400).json({
                message: 'Technician must be a member of the request\'s maintenance team'
            });
        }

        // Update request
        await request.update({
            assignedTechnicianId: assigneeId,
            status: request.status === 'New' ? 'In Progress' : request.status
        });

        // Fetch updated request
        const updatedRequest = await MaintenanceRequest.findByPk(request.id, {
            include: [
                {
                    association: 'equipment',
                    attributes: ['id', 'name', 'serialNumber', 'category']
                },
                {
                    association: 'assignedTeam',
                    attributes: ['id', 'name']
                },
                {
                    association: 'assignedTechnician',
                    attributes: ['id', 'firstName', 'lastName', 'email']
                },
                {
                    association: 'createdBy',
                    attributes: ['id', 'firstName', 'lastName', 'email']
                }
            ]
        });

        res.json({
            message: 'Technician assigned successfully',
            request: updatedRequest
        });
    } catch (error) {
        console.error('Assign technician error:', error);
        res.status(500).json({ message: 'Error assigning technician', error: error.message });
    }
});

// Delete request (Admin, Manager only)
router.delete('/:id', authenticate, authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const request = await MaintenanceRequest.findByPk(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        await request.destroy();

        res.json({ message: 'Request deleted successfully' });
    } catch (error) {
        console.error('Delete request error:', error);
        res.status(500).json({ message: 'Error deleting request', error: error.message });
    }
});

export default router;
