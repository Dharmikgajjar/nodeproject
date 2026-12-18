const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { asyncHandler } = require('../utils');

const FIELDS = ['name', 'category', 'description', 'price', 'image', 'stock', 'status'];
const pick = (body) => {
  const out = {};
  FIELDS.forEach((k) => {
    if (body[k] !== undefined) out[k] = body[k];
  });
  return out;
};

exports.getProducts = asyncHandler(async (req, res) => {
  const filter = { status: 'active' };
  if (req.query.category) {
    if (!mongoose.isValidObjectId(req.query.category)) return res.status(400).json({ message: 'Invalid category id' });
    filter.category = req.query.category;
  }
  const products = await Product.find(filter).populate('category', 'name slug').sort({ createdAt: -1 });
  res.json(products);
});

exports.getProductsByCategory = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;
  if (!mongoose.isValidObjectId(categoryId)) return res.status(400).json({ message: 'Invalid category id' });
  const products = await Product.find({ category: categoryId, status: 'active' })
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });
  res.json(products);
});

exports.getProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid product id' });
  const product = await Product.findOne({ _id: req.params.id, status: 'active' }).populate('category', 'name slug');
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

exports.createProduct = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  if (!data.category || !mongoose.isValidObjectId(data.category) || !(await Category.exists({ _id: data.category }))) {
    return res.status(400).json({ message: 'A valid category is required' });
  }
  const product = await Product.create(data);
  res.status(201).json(product);
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const data = pick(req.body);
  if (data.category && (!mongoose.isValidObjectId(data.category) || !(await Category.exists({ _id: data.category })))) {
    return res.status(400).json({ message: 'Invalid category' });
  }
  product.set(data);
  await product.save();
  res.json(product);
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  await product.deleteOne();
  res.json({ message: 'Product deleted' });
});
