const Cart = require("../models/Cart");

async function getCart(userId) {
  return Cart.findOne({ userId })
    .populate({ path: "items.productId", model: "Product" });
}

async function createOrGetCart(userId) {
  let cart = await Cart.findOne({ userId });
  if (!cart) cart = await Cart.create({ userId, items: [] });
  return cart;
}

async function addItem({ userId, productId, size, quantity }) {
  const cart = await createOrGetCart(userId);
  const existing = cart.items.find(
    (i) => i.productId.toString() === productId && i.size === (size || "")
  );
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.items.push({ productId, size: size || "", quantity });
  }
  await cart.save();
  return getCart(userId);
}

async function updateQty({ userId, productId, size, quantity }) {
  const cart = await Cart.findOne({ userId });
  if (!cart) return null;
  const item = cart.items.find(
    (i) => i.productId.toString() === productId && i.size === (size || "")
  );
  if (!item) return null;
  item.quantity = Math.max(1, quantity);
  await cart.save();
  return getCart(userId);
}

async function removeItem({ userId, productId, size }) {
  const cart = await Cart.findOne({ userId });
  if (!cart) return null;
  cart.items = cart.items.filter(
    (i) => !(i.productId.toString() === productId && i.size === (size || ""))
  );
  await cart.save();
  return getCart(userId);
}

async function clearCart(userId) {
  const cart = await Cart.findOne({ userId });
  if (!cart) return null;
  cart.items = [];
  await cart.save();
  return getCart(userId);
}


module.exports = { getCart, addItem, updateQty, removeItem, clearCart };
