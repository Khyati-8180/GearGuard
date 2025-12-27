import sequelize from '../config/database.js';
import UserModel from './User.js';
import MaintenanceTeamModel from './MaintenanceTeam.js';
import EquipmentModel from './Equipment.js';
import MaintenanceRequestModel from './MaintenanceRequest.js';

// Initialize models
const User = UserModel(sequelize);
const MaintenanceTeam = MaintenanceTeamModel(sequelize);
const Equipment = EquipmentModel(sequelize);
const MaintenanceRequest = MaintenanceRequestModel(sequelize);

// Define relationships

// User belongs to MaintenanceTeam (optional)
User.belongsTo(MaintenanceTeam, {
    foreignKey: {
        name: 'teamId',
        allowNull: true
    },
    as: 'team'
});

MaintenanceTeam.hasMany(User, {
    foreignKey: 'teamId',
    as: 'members'
});

// Equipment belongs to MaintenanceTeam (required)
Equipment.belongsTo(MaintenanceTeam, {
    foreignKey: {
        name: 'assignedTeamId',
        allowNull: false
    },
    as: 'assignedTeam'
});

MaintenanceTeam.hasMany(Equipment, {
    foreignKey: 'assignedTeamId',
    as: 'equipment'
});

// MaintenanceRequest belongs to Equipment (required)
MaintenanceRequest.belongsTo(Equipment, {
    foreignKey: {
        name: 'equipmentId',
        allowNull: false
    },
    as: 'equipment'
});

Equipment.hasMany(MaintenanceRequest, {
    foreignKey: 'equipmentId',
    as: 'maintenanceRequests'
});

// MaintenanceRequest belongs to MaintenanceTeam (auto-filled from Equipment)
MaintenanceRequest.belongsTo(MaintenanceTeam, {
    foreignKey: {
        name: 'assignedTeamId',
        allowNull: false
    },
    as: 'assignedTeam'
});

MaintenanceTeam.hasMany(MaintenanceRequest, {
    foreignKey: 'assignedTeamId',
    as: 'requests'
});

// MaintenanceRequest belongs to User (assigned technician, optional)
MaintenanceRequest.belongsTo(User, {
    foreignKey: {
        name: 'assignedTechnicianId',
        allowNull: true
    },
    as: 'assignedTechnician'
});

User.hasMany(MaintenanceRequest, {
    foreignKey: 'assignedTechnicianId',
    as: 'assignedRequests'
});

// MaintenanceRequest belongs to User (creator, required)
MaintenanceRequest.belongsTo(User, {
    foreignKey: {
        name: 'createdById',
        allowNull: false
    },
    as: 'createdBy'
});

User.hasMany(MaintenanceRequest, {
    foreignKey: 'createdById',
    as: 'createdRequests'
});

// Sync database (create tables if they don't exist)
const syncDatabase = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connection established successfully.');

        // Sync all models (alter: true will update existing tables)
        await sequelize.sync({ alter: true });
        console.log('✅ All models synchronized successfully.');
    } catch (error) {
        console.error('❌ Unable to connect to the database:', error);
        throw error;
    }
};

export {
    sequelize,
    User,
    MaintenanceTeam,
    Equipment,
    MaintenanceRequest,
    syncDatabase
};
