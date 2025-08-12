const express = require("express");
const { v4: uuidv4 } = require("uuid");
const { makeStore } = require("../utils/store");

const router = express.Router();
const restaurantsStore = makeStore("restaurants.json", []); // start empty

// GET /restaurants
router.get("/", async (req, res) => {
  const all = await restaurantsStore.read();
  res.json(all);
});

// GET /restaurants/:id
router.get("/:id", async (req, res) => {
  const all = await restaurantsStore.read();
  const r = all.find((x) => x.id === req.params.id);
  if (!r) return res.sendStatus(404);
  res.json(r);
});

// POST /restaurants
// Accepts { name } OR { name, address, lat, lng, place_id }
router.post("/", async (req, res) => {
  const { name, address, lat, lng, place_id } = req.body || {};
  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "name is required" });
  }

  const all = await restaurantsStore.read();
  const newRestaurant = {
    id: uuidv4(),
    name,
    ...(address ? { address } : {}),
    ...(lat != null ? { lat } : {}),
    ...(lng != null ? { lng } : {}),
    ...(place_id ? { place_id } : {}),
    createdAt: Date.now(),
  };

  all.push(newRestaurant);
  await restaurantsStore.write(all);
  res.json(newRestaurant);
});

// DELETE /restaurants/:id
router.delete("/:id", async (req, res) => {
  const all = await restaurantsStore.read();
  const next = all.filter((x) => x.id !== req.params.id);
  if (next.length === all.length) return res.sendStatus(404);
  await restaurantsStore.write(next);
  res.sendStatus(200);
});

// PUT /restaurants/:id  { newName }
router.put("/:id", async (req, res) => {
  const { newName } = req.body || {};
  if (!newName || typeof newName !== "string") {
    return res.status(400).json({ error: "newName is required" });
  }
  const all = await restaurantsStore.read();
  const r = all.find((x) => x.id === req.params.id);
  if (!r) return res.sendStatus(404);
  r.name = newName;
  await restaurantsStore.write(all);
  res.sendStatus(200);
});

module.exports = router;
// No preset export of the array anymore (we persist to JSON now)
