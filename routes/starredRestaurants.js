const express = require("express");
const { v4: uuidv4 } = require("uuid");
const { makeStore } = require("../utils/store");

const router = express.Router();
const starredStore = makeStore("starred.json", []);       // start empty
const restaurantsStore = makeStore("restaurants.json", []); // to look up names

// GET /restaurants/starred
router.get("/", async (req, res) => {
  const starred = await starredStore.read();
  res.json(starred);
});

// POST /restaurants/starred   { id } where id = restaurant id
// Creates a starred entry { id: <starredId>, name, comment: "" }
router.post("/", async (req, res) => {
  const { id } = req.body || {};
  if (!id) return res.status(400).json({ error: "Missing restaurant id." });

  const all = await restaurantsStore.read();
  const r = all.find((x) => x.id === id);
  if (!r) return res.status(404).json({ error: "Restaurant not found." });

  const starred = await starredStore.read();
  const existing = starred.find((s) => s.name === r.name);
  if (existing) return res.status(200).json(existing);

  const newStar = { id: uuidv4(), name: r.name, comment: "" };
  starred.push(newStar);
  await starredStore.write(starred);
  res.status(200).json(newStar);
});

// DELETE /restaurants/starred/:id   (id = starred entry id)
router.delete("/:id", async (req, res) => {
  const starred = await starredStore.read();
  const next = starred.filter((s) => s.id !== req.params.id);
  if (next.length === starred.length) return res.status(404).json({ error: "Starred item not found." });
  await starredStore.write(next);
  res.sendStatus(200);
});

// PUT /restaurants/starred/:id   { newComment }
router.put("/:id", async (req, res) => {
  const { newComment } = req.body || {};
  const starred = await starredStore.read();
  const item = starred.find((s) => s.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Starred item not found." });
  item.comment = newComment ?? "";
  await starredStore.write(starred);
  res.sendStatus(200);
});

// Optional: persist drag-to-reorder (frontend will try this)
// POST /restaurants/starred/reorder { order: [starredIds] }
router.post("/reorder", async (req, res) => {
  const { order } = req.body || {};
  if (!Array.isArray(order)) return res.status(400).json({ error: "order must be an array of starred ids" });

  const starred = await starredStore.read();
  const byId = new Map(starred.map((s) => [s.id, s]));
  const next = order.map((id) => byId.get(id)).filter(Boolean);

  // Keep any unknown ids at the end (or drop them)
  const unknown = starred.filter((s) => !byId.has(s.id)); // should be none
  const finalOrder = next.concat(unknown);

  await starredStore.write(finalOrder);
  res.json({ ok: true });
});

module.exports = router;
