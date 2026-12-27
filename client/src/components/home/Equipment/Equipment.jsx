import { useEffect, useState } from "react";

import {
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

import { getEquipments } from "../../../services/equipmentService";

import EquipmentCard from "./EquipmentCard";
import EquipmentModal from "./EquipmentModal";

import "./Equipment.css";

export default function Equipment() {

  const [equipments, setEquipments] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  useEffect(() => {
    getEquipments()
      .then((data) => setEquipments(data.equipments || []))
      .catch((err) => console.error("Failed to load equipment:", err));
  }, []);

  if (equipments.length === 0) return null;

  return (

    <section className="equipment-section">

      <div className="container">

        <div className="equipment-heading">

          <span className="heading-line"></span>

          <h2>OUR EQUIPMENT</h2>

          <span className="heading-line"></span>

        </div>

        <div className="equipment-slider">

          <button className="slider-btn">

            <FaChevronLeft />

          </button>

          <div className="equipment-cards">

            {equipments.map((item) => (

              <EquipmentCard
                key={item._id}
                equipment={item}
                onClick={() => setSelectedEquipment(item)}
              />

            ))}

          </div>

          <button className="slider-btn">

            <FaChevronRight />

          </button>

        </div>

      </div>

      {selectedEquipment && (

        <EquipmentModal
          equipment={selectedEquipment}
          onClose={() => setSelectedEquipment(null)}
        />

      )}

    </section>

  );
}