const Equipment = require("../models/Equipment");
const destroyImage = require("../utils/destroyImage");
const reorder = require("../utils/reorder");

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });

const sendError = (res, err) => {
  const isClientError =
    err.status === 400 || err.name === "ValidationError" || err.name === "CastError";

  if (!isClientError) console.error("Equipment error:", err);

  res.status(isClientError ? 400 : 500).json({ success: false, message: err.message });
};

const notFound = (res) =>
  res.status(404).json({ success: false, message: "Equipment not found." });

// Lists arrive as JSON strings because the form is multipart
const parseList = (value, name) => {
  let list = value;

  if (typeof value === "string") {
    try {
      list = JSON.parse(value);
    } catch {
      throw badRequest(`Invalid ${name}.`);
    }
  }

  if (!Array.isArray(list)) throw badRequest(`Invalid ${name}.`);
  return list;
};

// Only fields that were sent are returned, so updates can be partial
const readFields = (body = {}) => {
  const fields = {};

  for (const key of ["name", "description", "status"]) {
    if (body[key] !== undefined) fields[key] = body[key];
  }

  for (const key of ["applications", "specs"]) {
    if (body[key] !== undefined) fields[key] = parseList(body[key], key);
  }

  return fields;
};

const uploadedImage = (file) => ({ url: file.path, public_id: file.filename });

exports.getEquipments = async (req, res) => {
  try {
    const equipments = await Equipment.find().sort({ sortOrder: 1, createdAt: 1 });

    res.set("Cache-Control", "no-cache");
    res.json({ success: true, equipments });
  } catch (err) {
    sendError(res, err);
  }
};

exports.getEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) return notFound(res);

    res.json({ success: true, equipment });
  } catch (err) {
    sendError(res, err);
  }
};

exports.createEquipment = async (req, res) => {
  try {
    const fields = readFields(req.body);
    const last = await Equipment.findOne().sort({ sortOrder: -1 });

    const equipment = await Equipment.create({
      ...fields,
      sortOrder: last ? last.sortOrder + 1 : 0,
      ...(req.file && { image: uploadedImage(req.file) }),
    });

    res.status(201).json({
      success: true,
      message: "Equipment created successfully.",
      equipment,
    });
  } catch (err) {
    await destroyImage(req.file?.filename);
    sendError(res, err);
  }
};

exports.updateEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      await destroyImage(req.file?.filename);
      return notFound(res);
    }

    equipment.set(readFields(req.body));

    const oldPublicId = equipment.image?.public_id;
    if (req.file) equipment.image = uploadedImage(req.file);

    await equipment.save();

    // Delete the old image only once the new one is saved
    if (req.file) await destroyImage(oldPublicId);

    res.json({
      success: true,
      message: "Equipment updated successfully.",
      equipment,
    });
  } catch (err) {
    await destroyImage(req.file?.filename);
    sendError(res, err);
  }
};

exports.deleteEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findByIdAndDelete(req.params.id);
    if (!equipment) return notFound(res);

    await destroyImage(equipment.image?.public_id);

    res.json({ success: true, message: "Equipment deleted successfully." });
  } catch (err) {
    sendError(res, err);
  }
};

exports.reorderEquipments = reorder(Equipment, "sortOrder");
