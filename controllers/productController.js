// controllers/productController.js
const productService = require("../services/productService");

const createProduct = async (req, res) => {
  try {
    const { name, description, sizes, price, collection } = req.body;

    console.log("Incoming product data:", req.body);

    if (!name || !description || !sizes || !price || !collection) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const heroImage = req.files?.heroImage?.[0]
      ? `/uploads/${req.files.heroImage[0].filename}`
      : null;

    const showcaseImages = req.files?.showcaseImages?.length
      ? req.files.showcaseImages.map((file) => `/uploads/${file.filename}`)
      : [];

    if (!heroImage) {
      return res.status(400).json({ message: "Hero image is required" });
    }

    const parsedSizes =
      typeof sizes === "string" ? JSON.parse(sizes) : sizes;

    const product = await productService.createProduct({
      name,
      description,
      sizes: parsedSizes,
      price,
      collection,
      heroImage,
      showcaseImages,
    });

    res.status(201).json(product);
  } catch (error) {
    console.error("Product creation error:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createProduct };


const getProducts = async (req, res) => {
  try {
    const products = await productService.getAllProducts();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await productService.getProductById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { name, description, sizes, price, collection } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (sizes) updateData.sizes = JSON.parse(sizes);
    if (price) updateData.price = price;
    if (collection) updateData.collection = collection;

    if (req.files['heroImage']) {
      updateData.heroImage = `/uploads/${req.files['heroImage'][0].filename}`;
    }

    if (req.files['showcaseImages']) {
      updateData.showcaseImages = req.files['showcaseImages'].map(
        file => `/uploads/${file.filename}`
      );
    }

    const updated = await productService.updateProduct(req.params.id, updateData);
    if (!updated) return res.status(404).json({ message: 'Product not found' });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const deleted = await productService.deleteProduct(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
};
