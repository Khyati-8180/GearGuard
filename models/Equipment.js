import { DataTypes } from 'sequelize';

export default (sequelize) => {
    const Equipment = sequelize.define('Equipment', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        serialNumber: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        purchaseDate: {
            type: DataTypes.DATEONLY,
            allowNull: true
        },
        warrantyInfo: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        physicalLocation: {
            type: DataTypes.STRING,
            allowNull: true
        },
        department: {
            type: DataTypes.STRING,
            allowNull: true
        },
        assignedEmployee: {
            type: DataTypes.STRING,
            allowNull: true
        },
        status: {
            type: DataTypes.ENUM('Active', 'Scrapped'),
            allowNull: false,
            defaultValue: 'Active'
        },
        category: {
            type: DataTypes.STRING,
            allowNull: true
        }
    }, {
        tableName: 'equipment',
        timestamps: true
    });

    return Equipment;
};
