import { FaTruckMonster } from "react-icons/fa";

import "./Equipment.css";

export default function EquipmentImage({ equipment }) {
  if (!equipment.image?.url) {
    return (
      <div className="equipment-no-image">
        <FaTruckMonster />
      </div>
    );
  }

  return <img src={equipment.image.url} alt={equipment.name} />;
}
