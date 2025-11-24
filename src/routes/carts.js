const express = require('express');
const { Cart, CartItem, Product } = require('../models');

const router = express.Router();

//GET /carts/:cartId/items  – list items in a cart
router.get('/:cartId/items', async (req, res, next) => {
  try {
    const cartId = parseInt(req.params.cartId, 10);

    if (!Number.isInteger(cartId) || cartId <= 0) {
      return res.status(400).json({ error: 'Invalid cartId' });
    }

    const cart = await Cart.findByPk(cartId);
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    const items = await CartItem.findAll({
      where: { cart_id: cartId },
      include: Product,
    });

    const payload = items.map((item) => ({
      cart_item_id: item.cart_item_id,
      productId: item.product_id,
      quantity: item.quantity,
      product: item.Product
        ? {
            product_id: item.Product.product_id,
            sku: item.Product.sku,
            name: item.Product.name,
            description: item.Product.description,
            price: Number(item.Product.price),
          }
        : null,
    }));

    res.json(payload);
  } catch (err) {
    next(err);
  }
});

// POST /carts/:cartId/items  (add item)
router.post('/:cartId/items', async (req, res, next) => {
  try {
    const cartId = parseInt(req.params.cartId, 10);
    const { productId, quantity } = req.body;

    if (!Number.isInteger(cartId) || cartId <= 0) {
      return res.status(400).json({ error: 'Invalid cartId' });
    }
    if (!productId || !quantity || quantity < 1) {
      return res
        .status(400)
        .json({ error: 'productId and quantity >= 1 required' });
    }

    const cart = await Cart.findByPk(cartId);
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const [item, created] = await CartItem.findOrCreate({
      where: { cart_id: cartId, product_id: productId },
      defaults: { quantity },
    });

    if (!created) {
      item.quantity += quantity;
      await item.save();
    }

    const response = {
      cart_item_id: item.cart_item_id,
      productId: item.product_id,
      quantity: item.quantity,
    };

    res.status(201).json(response);
  } catch (err) {
    next(err);
  }
});

// PUT /carts/:cartId/items/:itemId  (update quantity)
router.put('/:cartId/items/:itemId', async (req, res, next) => {
  try {
    const cartId = parseInt(req.params.cartId, 10);
    const itemId = parseInt(req.params.itemId, 10);
    const { quantity } = req.body;

    if (!Number.isInteger(cartId) || !Number.isInteger(itemId)) {
      return res.status(400).json({ error: 'Invalid cartId or itemId' });
    }
    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'quantity must be >= 1' });
    }

    const item = await CartItem.findOne({
      where: { cart_item_id: itemId, cart_id: cartId },
    });

    if (!item) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    item.quantity = quantity;
    await item.save();

    const response = {
      cart_item_id: item.cart_item_id,
      productId: item.product_id,
      quantity: item.quantity,
    };

    res.json(response);
  } catch (err) {
    next(err);
  }
});

// DELETE /carts/:cartId/items/:itemId
router.delete('/:cartId/items/:itemId', async (req, res, next) => {
  try {
    const cartId = parseInt(req.params.cartId, 10);
    const itemId = parseInt(req.params.itemId, 10);

    if (!Number.isInteger(cartId) || !Number.isInteger(itemId)) {
      return res.status(400).json({ error: 'Invalid cartId or itemId' });
    }

    const deleted = await CartItem.destroy({
      where: { cart_item_id: itemId, cart_id: cartId },
    });

    if (!deleted) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
