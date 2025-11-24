const express = require('express');
const { Cart, CartItem, Product, Order, OrderItem } = require('../models');

const router = express.Router();

// POST /orders  (CheckoutRequest)
router.post('/', async (req, res, next) => {
  const t = await Order.sequelize.transaction();

  try {
    const { cartId, shippingAddressId } = req.body; // shippingAddressId is ignored for now

    if (!cartId) {
      await t.rollback();
      return res.status(400).json({ error: 'cartId is required' });
    }

    const cart = await Cart.findByPk(cartId, { transaction: t });
    if (!cart) {
      await t.rollback();
      return res.status(422).json({ error: 'Cart not found' });
    }

    const cartItems = await CartItem.findAll({
      where: { cart_id: cartId },
      include: Product,
      transaction: t
    });

    if (cartItems.length === 0) {
      await t.rollback();
      return res.status(422).json({ error: 'Cart is empty' });
    }

    let subtotal = 0;
    for (const item of cartItems) {
      subtotal += Number(item.quantity) * Number(item.Product.price);
    }

    const tax = Number((subtotal * 0.13).toFixed(2));
    const total = Number((subtotal + tax).toFixed(2));

    const order = await Order.create(
      {
        customer_id: cart.customer_id || 1, // demo: attach to customer 1 if missing
        subtotal,
        tax,
        total,
        status: 'placed',
      },
      { transaction: t }
    );

    for (const item of cartItems) {
      await OrderItem.create(
        {
          order_id: order.order_id,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.Product.price,
        },
        { transaction: t }
      );
    }

    await CartItem.destroy({ where: { cart_id: cartId }, transaction: t });

    await t.commit();

    const payload = {
      order_id: order.order_id,
      items: cartItems.map((ci) => ({
        productId: ci.product_id,
        quantity: ci.quantity,
      })),
      subtotal,
      tax,
      total,
      placed_at: order.placed_at,
    };

    res.status(201).json(payload);
  } catch (err) {
    await t.rollback();
    next(err);
  }
});

// GET /orders  -> array of Order
router.get('/', async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      include: {
        model: OrderItem,
        include: Product,
      },
    });

    const payload = orders.map((o) => ({
      order_id: o.order_id,
      items: o.OrderItems.map((oi) => ({
        productId: oi.product_id,
        quantity: oi.quantity,
      })),
      subtotal: Number(o.subtotal),
      tax: Number(o.tax),
      total: Number(o.total),
      placed_at: o.placed_at,
    }));

    res.json(payload);
  } catch (err) {
    next(err);
  }
});

// GET /orders/{orderId}
router.get('/:orderId', async (req, res, next) => {
  try {
    const orderId = parseInt(req.params.orderId, 10);
    if (!Number.isInteger(orderId)) {
      return res.status(400).json({ error: 'Invalid orderId' });
    }

    const o = await Order.findByPk(orderId, {
      include: {
        model: OrderItem,
        include: Product,
      },
    });

    if (!o) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const payload = {
      order_id: o.order_id,
      items: o.OrderItems.map((oi) => ({
        productId: oi.product_id,
        quantity: oi.quantity,
      })),
      subtotal: Number(o.subtotal),
      tax: Number(o.tax),
      total: Number(o.total),
      placed_at: o.placed_at,
    };

    res.json(payload);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
