
const { DataTypes } = require('sequelize');
const { sequelize } = require('../db');

// Customers (from create_tables.sql)
const Customer = sequelize.define('Customer', {
  customer_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  full_name: { type: DataTypes.STRING, allowNull: false },
});

// Products
const Product = sequelize.define('Product', {
  product_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  sku: { type: DataTypes.STRING, allowNull: false, unique: true },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
});

// Carts
const Cart = sequelize.define('Cart', {
  cart_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
});

// Cart Items
const CartItem = sequelize.define('CartItem', {
  cart_item_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1 },
  },
});

// Orders
const Order = sequelize.define('Order', {
  order_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  tax: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'placed' },
  placed_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
});

// Order Items
const OrderItem = sequelize.define('OrderItem', {
  order_item_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  unit_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1 },
  },
});

// Associations 
Customer.hasMany(Cart, { foreignKey: 'customer_id' });
Cart.belongsTo(Customer, { foreignKey: 'customer_id' });

Cart.hasMany(CartItem, { foreignKey: 'cart_id' });
CartItem.belongsTo(Cart, { foreignKey: 'cart_id' });

Product.hasMany(CartItem, { foreignKey: 'product_id' });
CartItem.belongsTo(Product, { foreignKey: 'product_id' });

Customer.hasMany(Order, { foreignKey: 'customer_id' });
Order.belongsTo(Customer, { foreignKey: 'customer_id' });

Order.hasMany(OrderItem, { foreignKey: 'order_id' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id' });

Product.hasMany(OrderItem, { foreignKey: 'product_id' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id' });

async function syncModels() {
  
  await sequelize.sync({ alter: true });
}

module.exports = {
  Customer,
  Product,
  Cart,
  CartItem,
  Order,
  OrderItem,
  syncModels,
};
