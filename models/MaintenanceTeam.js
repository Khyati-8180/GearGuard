import { DataTypes } from 'sequelize';

export default (sequelize) => {
    const MaintenanceTeam = sequelize.define('MaintenanceTeam', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        tableName: 'maintenance_teams',
        timestamps: true
    });

    return MaintenanceTeam;
};
