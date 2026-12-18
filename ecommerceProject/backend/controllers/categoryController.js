const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { asyncHandler } = require('../utils');

const pick = (body) => {
  const out = {};
  ['name', 'description', 'image', 'status'].forEach((k) => {
    if (body[k] !== undefined) out[k] = body[k];
  });
  return out;
};

exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ status: 'active' }).sort({ name: 1 });
  res.json(categories);
});

exports.getCategory = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid category id' });
  const category = await Category.findOne({ _id: req.params.id, status: 'active' });
  if (!category) return res.status(404).json({ message: 'Category not found' });
  res.json(category);
});

exports.createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(pick(req.body));
  res.status(201).json(category);
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found' });
  category.set(pick(req.body));
  await category.save();
  res.json(category);
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found' });

  const inUse = await Product.countDocuments({ category: category._id });
  if (inUse > 0) {
    return res.status(400).json({ message: `Cannot delete: ${inUse} product(s) use this category` });
  }
  await category.deleteOne();
  res.json({ message: 'Category deleted' });
});
