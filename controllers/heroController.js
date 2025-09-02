const heroService = require('../services/heroService');
const fs = require('fs');
const path = require('path');

exports.getAll = async (req, res) => {
  const heros = await heroService.getAllHeros();
  res.json(heros);
};

exports.create = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Image is required' });

  const image = `/uploads/${req.file.filename}`;
  const hero = await heroService.createHero({ image });
  res.status(201).json(hero);
};

exports.update = async (req, res) => {
  const { id } = req.params;
  if (!req.file) return res.status(400).json({ message: 'Image is required' });

  const newImage = `/uploads/${req.file.filename}`;
  const existing = await heroService.updateHero(id, { image: newImage });

  // delete old image
  if (existing?.image) {
    const oldPath = path.join(__dirname, '..', existing.image);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }

  res.json(existing);
};

exports.delete = async (req, res) => {
  const { id } = req.params;
  const hero = await heroService.deleteHero(id);

  if (hero?.image) {
    const imgPath = path.join(__dirname, '..', hero.image);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }

  res.json({ message: 'Deleted successfully' });
};
