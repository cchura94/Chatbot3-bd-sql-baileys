const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require("./conexion");

const Contacto = sequelize.define(
  'Contacto',
  {
    nombre: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    nro_whatsapp: {
      type: DataTypes.STRING(30),
      allowNull: false
    },
    saldo: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
    }
  },
  {
    
  },
);

Contacto.sync();

module.exports = Contacto;