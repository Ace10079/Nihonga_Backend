const Hero = require('../models/Hero');

exports.getAllHeros = () => Hero.find();

exports.createHero = (data) => Hero.create(data);

exports.updateHero = (id, data) => Hero.findByIdAndUpdate(id, data, { new: true });

exports.deleteHero = (id) => Hero.findByIdAndDelete(id);
