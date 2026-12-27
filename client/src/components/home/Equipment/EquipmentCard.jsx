import EquipmentImage from "./EquipmentImage";

import "./Equipment.css";

export default function EquipmentCard({
  equipment,
  onClick,
}) {
  return (
    <div
      className="equipment-card"
      onClick={onClick}
    >
      <div className="equipment-image">

        <EquipmentImage equipment={equipment} />

      </div>

      <div className="equipment-card-footer">

        <h4>{equipment.name}</h4>

        <span
          className={`equipment-status ${equipment.status === "Operational" ? "operational" : ""}`}
        >
          {equipment.status}
        </span>

      </div>

    </div>
  );
}