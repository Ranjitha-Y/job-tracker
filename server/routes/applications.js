const router = require("express").Router();
const Application = require("../models/Application");
const auth = require("../middleware/auth");

router.use(auth);

// Accept only these fields, so nobody can set "user" themselves
const pick = (body = {}) => {
  const data = {};
  for (const key of ["company", "role", "status", "followUpDate", "notes"]) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  return data;
};

router.get("/", async (req, res) => {
  const filter = { user: req.userId };
  const { status, q } = req.query;
  if (typeof status === "string" && status) filter.status = status;
  if (typeof q === "string" && q) {
    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.company = new RegExp(safe, "i");
  }
  res.json(await Application.find(filter).sort({ createdAt: -1 }));
});

router.post("/", async (req, res) => {
  const item = await Application.create({ ...pick(req.body), user: req.userId });
  res.status(201).json(item);
});

router.put("/:id", async (req, res) => {
  const item = await Application.findOne({ _id: req.params.id, user: req.userId });
  if (!item) return res.status(404).json({ message: "Application not found" });
  item.set(pick(req.body));
  res.json(await item.save());
});

router.delete("/:id", async (req, res) => {
  const item = await Application.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!item) return res.status(404).json({ message: "Application not found" });
  res.json({ message: "Deleted" });
});

module.exports = router;