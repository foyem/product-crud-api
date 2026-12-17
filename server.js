const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Built-in middleware to parse incoming JSON request bodies
app.use(express.json());

// In-memory storage for products
let products = [
  { id: 1, name: 'Wireless Mouse', price: 25.99, category: 'Electronics', inStock: true },
  { id: 2, name: 'Mechanical Keyboard', price: 79.5, category: 'Electronics', inStock: true }
];
let nextId = 3;

// Helper to find product index by numeric ID
const findProductIndex = (idParam) => {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) return -1;
  return products.findIndex((p) => p.id === id);
};

// GET /products - Get all products
app.get('/products', (req, res) => {
  res.status(200).json({
    count: products.length,
    data: products
  });
});

// GET /products/:id - Get a single product by ID
app.get('/products/:id', (req, res) => {
  const index = findProductIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.status(200).json({ data: products[index] });
});

// POST /products - Create a new product
app.post('/products', (req, res) => {
  const { name, price, category, inStock } = req.body;

  if (!name || typeof name !== 'string' || typeof price !== 'number' || Number.isNaN(price)) {
    return res.status(400).json({
      error: 'Invalid payload. "name" (string) and "price" (number) are required.'
    });
  }

  const newProduct = {
    id: nextId++,
    name: name.trim(),
    price,
    category: category || 'General',
    inStock: typeof inStock === 'boolean' ? inStock : true
  };

  products.push(newProduct);
  res.status(201).json({
    message: 'Product created successfully',
    data: newProduct
  });
});

// PUT /products/:id - Full/partial update of an existing product
app.put('/products/:id', (req, res) => {
  const index = findProductIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const { name, price, category, inStock } = req.body;
  if (price !== undefined && (typeof price !== 'number' || Number.isNaN(price))) {
    return res.status(400).json({ error: '"price" must be a valid number' });
  }

  const existing = products[index];
  const updatedProduct = {
    ...existing,
    ...(name !== undefined && { name: String(name).trim() }),
    ...(price !== undefined && { price }),
    ...(category !== undefined && { category }),
    ...(inStock !== undefined && { inStock: Boolean(inStock) })
  };

  products[index] = updatedProduct;
  res.status(200).json({
    message: 'Product updated successfully',
    data: updatedProduct
  });
});

// DELETE /products/:id - Delete a product by ID
app.delete('/products/:id', (req, res) => {
  const index = findProductIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const [deletedProduct] = products.splice(index, 1);
  res.status(200).json({
    message: 'Product deleted successfully',
    data: deletedProduct
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});