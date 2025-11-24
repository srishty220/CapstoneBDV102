require('dotenv').config();
const express = require('express');
const { testConnection } = require('./db');
const { syncModels } = require('./models');

const productsRouter = require('./routes/products');
const cartsRouter = require('./routes/carts');
const ordersRouter = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Health
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Routes from your OpenAPI
app.use('/products', productsRouter);
app.use('/carts', cartsRouter);
app.use('/orders', ordersRouter);

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal Server Error' });
});

async function start() {
  await testConnection();
  await syncModels();

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
});
