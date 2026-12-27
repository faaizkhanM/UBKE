const Equipment = require("../models/Equipment");
const WebsiteSetting = require("../models/WebsiteSetting");

// The items the website showed before equipment moved to the database.
// Their images ship with the public site (client/public/images/equipment).
const defaultEquipments = [
  {
    name: "Excavators",
    description: "Excavators are essential heavy-duty machines used for excavation, overburden removal, trenching and material handling in mining operations. Their powerful hydraulic systems ensure efficient digging even in demanding environments.",
    applications: [
      "Surface Excavation",
      "Material Loading",
      "Site Preparation",
      "Rock & Soil Removal"
    ],
    image: {
      url: "/images/equipment/excavator.jpg"
    },
    sortOrder: 0
  },
  {
    name: "Dump Trucks",
    description: "Dump trucks transport extracted minerals and waste materials safely throughout mining sites. They are designed for high-capacity hauling under harsh operating conditions.",
    applications: [
      "Ore Transportation",
      "Material Hauling",
      "Waste Removal",
      "Mine Logistics"
    ],
    image: {
      url: "/images/equipment/dumptruck.jpg"
    },
    sortOrder: 1
  },
  {
    name: "Wheel Loaders",
    description: "Wheel loaders efficiently move, load and transfer materials across mining operations. Their versatility makes them indispensable for daily production activities.",
    applications: [
      "Loading Operations",
      "Material Transfer",
      "Stockpile Handling",
      "Site Maintenance"
    ],
    image: {
      url: "/images/equipment/loader.jpg"
    },
    sortOrder: 2
  },
  {
    name: "Drilling Machines",
    description: "Drilling equipment creates accurate boreholes for exploration and blasting preparation. They play an important role in mine planning and resource extraction.",
    applications: [
      "Exploration",
      "Blast Hole Drilling",
      "Geological Survey",
      "Mine Development"
    ],
    image: {
      url: "/images/equipment/drilling.jpg"
    },
    sortOrder: 3
  },
  {
    name: "Crushers & Screens",
    description: "Crushing and screening systems process mined materials into usable sizes for transportation and industrial applications while maintaining product quality.",
    applications: [
      "Material Crushing",
      "Screening",
      "Aggregate Processing",
      "Quality Control"
    ],
    image: {
      url: "/images/equipment/crusher.jpg"
    },
    sortOrder: 4
  }
];

// Runs at startup and inserts the defaults exactly once. The flag is claimed
// atomically, so parallel Passenger processes cannot insert duplicates and
// items the admin deletes later do not come back.
module.exports = async () => {
  try {
    if (!(await WebsiteSetting.exists({}))) await WebsiteSetting.create({});

    const claimed = await WebsiteSetting.findOneAndUpdate(
      { equipmentSeeded: { $ne: true } },
      { $set: { equipmentSeeded: true } }
    );

    if (!claimed) return;

    try {
      if ((await Equipment.countDocuments()) === 0) {
        await Equipment.insertMany(defaultEquipments);
        console.log("Default equipment added");
      }
    } catch (err) {
      // Release the claim so the next start can retry
      await WebsiteSetting.updateOne(
        { _id: claimed._id },
        { $set: { equipmentSeeded: false } }
      );
      throw err;
    }
  } catch (err) {
    console.error("Equipment seed failed:", err);
  }
};
