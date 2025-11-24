const { testConnection } = require('./db');
const { syncModels, Customer, Product, Cart } = require('./models');

async function seed() {
  await testConnection();
  await syncModels();

  const [customer] = await Customer.findOrCreate({
    where: { email: 'demo@swiftcart.test' },
    defaults: { full_name: 'Demo Customer' },
  });

  // Create one cart for this customer with cart_id = 1
  const [cart] = await Cart.findOrCreate({
    where: { cart_id: 1 },
    defaults: { customer_id: customer.customer_id },
  });

  console.log('Customer:', customer.customer_id, 'Cart:', cart.cart_id);

  const productsData = [
    { sku: 'SKU-1007', name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', price: 24.5 },
    { sku: 'SKU-1008', name: 'Mechanical Keyboard', description: 'Backlit mechanical keyboard', price: 69.0 },
    // add more if you want, based on your create_products.sql
  ];

  for (const p of productsData) {
    await Product.findOrCreate({
      where: { sku: p.sku },
      defaults: p,
    });
  }

  console.log('Seed complete');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
