const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require("./conexion");

const Producto = sequelize.define(
  'Producto',
  {
    nombre: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    descripcion: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    precio: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
    },
    stock: {
      type: DataTypes.INTEGER
    },
    imagen: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    categoria: {
      type: DataTypes.STRING(50)
    }
  },
  {
    
  },
);

Producto.sync();

module.exports = Producto;