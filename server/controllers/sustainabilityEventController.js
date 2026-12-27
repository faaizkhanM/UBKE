const SustainabilityEvent = require("../models/SustainabilityEvent");

exports.getEvents = async (req, res) => {
  try {
    const events = await SustainabilityEvent.find({ isActive: true }).sort({ date: -1, order: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAdminEvents = async (req, res) => {
  try {
    const events = await SustainabilityEvent.find().sort({ date: -1, order: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getEvent = async (req, res) => {
  try {
    const event = await SustainabilityEvent.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Sustainability event not found" });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createEvent = async (req, res) => {
  try {
    const event = await SustainabilityEvent.create({
      title: req.body.title,
      type: req.body.type,
      date: req.body.date,
      location: req.body.location,
      shortDescription: req.body.shortDescription,
      description: req.body.description,
      image: req.file?.path || "",
      isActive: req.body.isActive !== "false" && req.body.isActive !== false,
      order: req.body.order || 0,
    });
    res.status(201).json(event);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const updateData = {
      title: req.body.title,
      type: req.body.type,
      date: req.body.date,
      location: req.body.location,
      shortDescription: req.body.shortDescription,
      description: req.body.description,
      isActive: req.body.isActive !== "false" && req.body.isActive !== false,
      order: req.body.order || 0,
    };
    if (req.file) updateData.image = req.file.path;

    const event = await SustainabilityEvent.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!event) return res.status(404).json({ message: "Sustainability event not found" });
    res.json(event);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const event = await SustainabilityEvent.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Sustainability event not found" });
    res.json({ message: "Sustainability event deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};