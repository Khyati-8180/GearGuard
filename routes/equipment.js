import express from 'express';
import { Equipment, MaintenanceTeam, MaintenanceRequest, User } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Op } from 'sequelize';

const router = express.Router();

// Helper function to generate serial number
const generateSerialNumber = async () => {
    const year = new Date().getFullYear();
    const count = await Equipment.count();
    const sequenceNumber = (count + 1).toString().padStart(4, '0');
    return `EQ-${year}-${sequenceNumber}`;
};

// Get all equipment with search and filter
router.get('/', authenticate, async (req, res) => {
    try {
        const { search, department, assignedEmployee, status } = req.query;

        const where = {};

        // Search by name or serial number
        if (search) {
            where[Op.or] = [
                { name: { [Op.iLike]: `%${search}%` } },
                { serialNumber: { [Op.iLike]: `%${search}%` } }
            ];
        }

        // Filter by department
        if (department) {
            where.department = department;
        }

        // Filter by assigned employee
        if (assignedEmployee) {
            where.assignedEmployee = { [Op.iLike]: `%${assignedEmployee}%` };
        }

        // Filter by status
        if (status) {
            where.status = status;
        }

        const equipment = await Equipment.findAll({
            where,
            include: [
                {
                    association: 'assignedTeam',
                    attributes: ['id', 'name']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.json({ equipment });
    } catch (error) {
        console.error('Get equipment error:', error);
        res.status(500).json({ message: 'Error fetching equipment', error: error.message });
    }
});

// Get single equipment by ID
router.get('/:id', authenticate, async (req, res) => {
    try {
        const equipment = await Equipment.findByPk(req.params.id, {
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

        res.json({ equipment });
    } catch (error) {
        console.error('Get equipment error:', error);
        res.status(500).json({ message: 'Error fetching equipment', error: error.message });
    }
});

// Get maintenance requests for specific equipment (Smart Button)
router.get('/:id/requests', authenticate, async (req, res) => {
    try {
        const { status } = req.query;

        const where = { equipmentId: req.params.id };

        if (status) {
            where.status = status;
        }

        const requests = await MaintenanceRequest.findAll({
            where,
            include: [
                {
                    association: 'assignedTechnician',
                    attributes: ['id', 'firstName', 'lastName', 'email']
                },
                {
                    association: 'assignedTeam',
                    attributes: ['id', 'name']
                },
                {
                    association: 'createdBy',
                    attributes: ['id', 'firstName', 'lastName', 'email']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        // Count open requests (New, In Progress)
        const openCount = requests.filter(r =>
            r.status === 'New' || r.status === 'In Progress'
        ).length;

        res.json({ requests, openCount });
    } catch (error) {
        console.error('Get equipment requests error:', error);
        res.status(500).json({ message: 'Error fetching requests', error: error.message });
    }
});

// Create new equipment (Admin, Manager only)
router.post('/', authenticate, authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const {
            name,
            serialNumber,
            purchaseDate,
            warrantyInfo,
            physicalLocation,
            department,
            assignedEmployee,
            assignedTeamId,
            category
        } = req.body;

        // Validate required fields (serial number is now optional)
        if (!name || !assignedTeamId) {
            return res.status(400).json({
                message: 'Name and assigned team are required'
            });
        }

        // Verify team exists
        const team = await MaintenanceTeam.findByPk(assignedTeamId);
        if (!team) {
            return res.status(404).json({ message: 'Maintenance team not found' });
        }

        // Auto-generate serial number if not provided
        let finalSerialNumber = serialNumber;
        if (!finalSerialNumber) {
            finalSerialNumber = await generateSerialNumber();
        }

        const equipment = await Equipment.create({
            name,
            serialNumber: finalSerialNumber,
            purchaseDate,
            warrantyInfo,
            physicalLocation,
            department,
            assignedEmployee,
            assignedTeamId,
            category,
            status: 'Active'
        });

        // Fetch with associations
        const createdEquipment = await Equipment.findByPk(equipment.id, {
            include: [
                {
                    association: 'assignedTeam',
                    attributes: ['id', 'name']
                }
            ]
        });

        res.status(201).json({
            message: 'Equipment created successfully',
            equipment: createdEquipment
        });
    } catch (error) {
        console.error('Create equipment error:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ message: 'Equipment with this serial number already exists' });
        }

        res.status(500).json({ message: 'Error creating equipment', error: error.message });
    }
});

// Update equipment (Admin, Manager only)
router.put('/:id', authenticate, authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const equipment = await Equipment.findByPk(req.params.id);

        if (!equipment) {
            return res.status(404).json({ message: 'Equipment not found' });
        }

        const {
            name,
            serialNumber,
            purchaseDate,
            warrantyInfo,
            physicalLocation,
            department,
            assignedEmployee,
            assignedTeamId,
            category,
            status
        } = req.body;

        // If team is being changed, verify it exists
        if (assignedTeamId && assignedTeamId !== equipment.assignedTeamId) {
            const team = await MaintenanceTeam.findByPk(assignedTeamId);
            if (!team) {
                return res.status(404).json({ message: 'Maintenance team not found' });
            }
        }

        await equipment.update({
            name: name || equipment.name,
            serialNumber: serialNumber || equipment.serialNumber,
            purchaseDate: purchaseDate !== undefined ? purchaseDate : equipment.purchaseDate,
            warrantyInfo: warrantyInfo !== undefined ? warrantyInfo : equipment.warrantyInfo,
            physicalLocation: physicalLocation !== undefined ? physicalLocation : equipment.physicalLocation,
            department: department !== undefined ? department : equipment.department,
            assignedEmployee: assignedEmployee !== undefined ? assignedEmployee : equipment.assignedEmployee,
            assignedTeamId: assignedTeamId || equipment.assignedTeamId,
            category: category !== undefined ? category : equipment.category,
            status: status || equipment.status
        });

        // Fetch updated equipment with associations
        const updatedEquipment = await Equipment.findByPk(equipment.id, {
            include: [
                {
                    association: 'assignedTeam',
                    attributes: ['id', 'name']
                }
            ]
        });

        res.json({
            message: 'Equipment updated successfully',
            equipment: updatedEquipment
        });
    } catch (error) {
        console.error('Update equipment error:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ message: 'Equipment with this serial number already exists' });
        }

        res.status(500).json({ message: 'Error updating equipment', error: error.message });
    }
});

// Delete equipment (Admin only)
router.delete('/:id', authenticate, authorize('Admin'), async (req, res) => {
    try {
        const equipment = await Equipment.findByPk(req.params.id);

        if (!equipment) {
            return res.status(404).json({ message: 'Equipment not found' });
        }

        // Check if equipment has maintenance requests
        const requestCount = await MaintenanceRequest.count({
            where: { equipmentId: req.params.id }
        });

        if (requestCount > 0) {
            return res.status(400).json({
                message: 'Cannot delete equipment with existing maintenance requests'
            });
        }

        await equipment.destroy();

        res.json({ message: 'Equipment deleted successfully' });
    } catch (error) {
        console.error('Delete equipment error:', error);
        res.status(500).json({ message: 'Error deleting equipment', error: error.message });
    }
});

export default router;
