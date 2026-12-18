const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { asyncHandler } = require('../utils');


const formatCart = async (cart) => {
  if (!cart) return { items: [], total: 0, itemCount: 0 };
  await cart.populate('items.product');

  const items = cart.items
    .filter((item) => item.product) 
    .map((item) => ({
      _id: item._id,
      product: item.product,
      quantity: item.quantity,
      lineTotal: item.product.price * item.quantity,
    }));

  return {
    _id: cart._id,
    items,
    total: items.reduce((sum, i) => sum + i.lineTotal, 0),
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
  };
};

const isPositiveInt = (n) => Number.isInteger(n) && n > 0;

exports.getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  res.json(await formatCart(cart));
});

exports.addItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const quantity = Number(req.body.quantity ?? 1);

  if (!mongoose.isValidObjectId(productId)) return res.status(400).json({ message: 'Invalid product id' });
  if (!isPositiveInt(quantity)) return res.status(400).json({ message: 'Quantity must be a positive integer' });

  const product = await Product.findOne({ _id: productId, status: 'active' });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (product.stock < quantity) return res.status(400).json({ message: `Only ${product.stock} in stock` });

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = new Cart({ user: req.user._id, items: [] });

  const existing = cart.items.find((i) => i.product.toString() === productId);
  if (existing) {
    const newQty = existing.quantity + quantity;
    if (newQty > product.stock) {
      return res.status(400).json({ message: `Only ${product.stock} in stock (you already have ${existing.quantity} in cart)` });
    }
    existing.quantity = newQty;
  } else {
    cart.items.push({ product: product._id, quantity });
  }

  await cart.save();
  res.status(201).json(await formatCart(cart));
});

exports.updateItem = asyncHandler(async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (!isPositiveInt(quantity)) return res.status(400).json({ message: 'Quantity must be a positive integer' });

  const cart = await Cart.findOne({ user: req.user._id });
  const item = cart && cart.items.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Cart item not found' });

  const product = await Product.findOne({ _id: item.product, status: 'active' });
  if (!product) return res.status(404).json({ message: 'Product is no longer available' });
  if (quantity > product.stock) return res.status(400).json({ message: `Only ${product.stock} in stock` });

  item.quantity = quantity;
  await cart.save();
  res.json(await formatCart(cart));
});

exports.removeItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  const item = cart && cart.items.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Cart item not found' });

  cart.items.pull({ _id: req.params.itemId });
  await cart.save();
  res.json(await formatCart(cart));
});

exports.clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    await cart.save();
  }
  res.json(await formatCart(cart));
});
