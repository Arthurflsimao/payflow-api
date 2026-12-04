const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Payment = sequelize.define('Payment', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },

    gateway_payment_id: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true
    },

    checkout_url: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },

    currency: {
        type: DataTypes.STRING(3),
        allowNull: false,
        defaultValue: 'BRL'
    },

    method: {
        type: DataTypes.STRING(30),
        allowNull: false
    },

    status: {
        type: DataTypes.ENUM(
            'PENDING',
            'PAID',
            'FAILED',
            'CANCELLED'
        ),
        allowNull: false,
        defaultValue: 'PENDING'
    },

    description: {
        type: DataTypes.STRING(255),
        allowNull: true
    },

    external_reference: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true
    },

    gateway_response: {
        type: DataTypes.JSON,
        allowNull: true
    }
}, {
    tableName: 'payments',
    timestamps: true,
    underscored: true
});

module.exports = Payment;