const collectionService = require('../services/collectionService');

const createCollection = async (req, res) => {
  try {
    const { name } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    if (!name || !image) {
      return res.status(400).json({ message: 'Name and image are required' });
    }

    const collection = await collectionService.createCollection({ name, image });
    res.status(201).json(collection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCollections = async (req, res) => {
  try {
    const collections = await collectionService.getAllCollections();
    res.json(collections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCollectionById = async (req, res) => {
  try {
    const collection = await collectionService.getCollectionById(req.params.id);
    if (!collection) return res.status(404).json({ message: 'Collection not found' });
    res.json(collection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateCollection = async (req, res) => {
  try {
    const { name } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : undefined;

    const updateData = {};
    if (name) updateData.name = name;
    if (image) updateData.image = image;

    const updated = await collectionService.updateCollection(req.params.id, updateData);
    if (!updated) return res.status(404).json({ message: 'Collection not found' });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteCollection = async (req, res) => {
  try {
    const deleted = await collectionService.deleteCollection(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Collection not found' });

    res.json({ message: 'Collection deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCollection,
  getCollections,
  getCollectionById,
  updateCollection,
  deleteCollection
};
