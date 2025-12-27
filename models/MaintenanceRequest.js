import { DataTypes } from 'sequelize';

export default (sequelize) => {
    const MaintenanceRequest = sequelize.define('MaintenanceRequest', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        subject: {
            type: DataTypes.STRING,
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        requestType: {
            type: DataTypes.ENUM('Corrective', 'Preventive'),
            allowNull: false
        },
        equipmentCategory: {
            type: DataTypes.STRING,
            allowNull: true
        },
        scheduledDate: {
            type: DataTypes.DATE,
            allowNull: true,
            validate: {
                // Scheduled date is required for Preventive maintenance
                isRequiredForPreventive(value) {
                    if (this.requestType === 'Preventive' && !value) {
                        throw new Error('Scheduled date is required for Preventive maintenance');
                    }
                }
            }
        },
        hoursSpent: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
            defaultValue: 0
        },
        status: {
            type: DataTypes.ENUM('New', 'In Progress', 'Repaired', 'Scrap'),
            allowNull: false,
            defaultValue: 'New'
        }
    }, {
        tableName: 'maintenance_requests',
        timestamps: true,
        hooks: {
            // When request is moved to Scrap, update equipment status
            afterUpdate: async (request, options) => {
                if (request.changed('status') && request.status === 'Scrap') {
                    const Equipment = sequelize.models.Equipment;
                    await Equipment.update(
                        { status: 'Scrapped' },
                        { where: { id: request.equipmentId } }
                    );
                    console.log(`Equipment ${request.equipmentId} marked as Scrapped due to request ${request.id}`);
                }
            }
        }
    });

    return MaintenanceRequest;
};
