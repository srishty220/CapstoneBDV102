const express = require('express');
const { Product } = require('../models');

const router = express.Router();

// GET /products  -> array of Product schema
router.get('/', async (req, res, next) => {
  try {
    const products = await Product.findAll();

    const payload = products.map((p) => ({
      product_id: p.product_id,
      sku: p.sku,
      name: p.name,
      description: p.description,
      price: Number(p.price),
    }));

    res.json(payload);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
