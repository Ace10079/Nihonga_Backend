const Landing = require('../models/Landing');

exports.getLanding = async (req, res) => {
  let landing = await Landing.findOne()
    .populate('heros')
    .populate('collections')
    .populate('bestSellers');
  
  if (!landing) {
    landing = await Landing.create({});
  }

  res.json(landing);
};

exports.updateCollections = async (req, res) => {
  const { collections } = req.body; // array of collection IDs
  let landing = await Landing.findOne();
  if (!landing) landing = await Landing.create({});
  landing.collections = collections;
  await landing.save();
  res.json(landing);
};

exports.updateBestSellers = async (req, res) => {
  const { bestSellers } = req.body; // array of product IDs
  let landing = await Landing.findOne();
  if (!landing) landing = await Landing.create({});
  landing.bestSellers = bestSellers;
  await landing.save();
  res.json(landing);
};
