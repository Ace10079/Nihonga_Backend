const Collection = require('../models/Collection');

const createCollection = async (data) => {
  return await Collection.create(data);
};

const getAllCollections = async () => {
  return await Collection.find();
};

const getCollectionById = async (id) => {
  return await Collection.findById(id);
};

const updateCollection = async (id, data) => {
  return await Collection.findByIdAndUpdate(id, data, { new: true });
};

const deleteCollection = async (id) => {
  return await Collection.findByIdAndDelete(id);
};

module.exports = {
  createCollection,
  getAllCollections,
  getCollectionById,
  updateCollection,
  deleteCollection
};
