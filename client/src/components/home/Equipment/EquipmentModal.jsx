import { useEffect } from "react";
import { FaTimes, FaCheckCircle } from "react-icons/fa";

import EquipmentImage from "./EquipmentImage";

import "./Equipment.css";

export default function EquipmentModal({
  equipment,
  onClose,
}) {
  useEffect(() => {
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  if (!equipment) return null;

  return (
    <div
      className="equipment-modal-overlay"
      onClick={onClose}
    >
      <div
        className="equipment-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="equipment-close"
          onClick={onClose}
        >
          <FaTimes />
        </button>

        <div className="equipment-modal-image">

          <EquipmentImage equipment={equipment} />

        </div>

        <div className="equipment-modal-content">

          <span className="equipment-tag">

            Mining Equipment

          </span>

          <h2>{equipment.name}</h2>

          <p>{equipment.description}</p>

          <p className="equipment-modal-status">
            <strong>Status:</strong> {equipment.status}
          </p>

          {equipment.specs?.length > 0 && (
            <>
              <h4>Specifications</h4>

              <dl className="equipment-specs">
                {equipment.specs.map((spec, index) => (
                  <div key={index}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}

          {equipment.applications?.length > 0 && (
            <>
              <h4>Applications</h4>

              <ul>
                {equipment.applications.map((item, index) => (
                  <li key={index}>
                    <FaCheckCircle />
                    {item}
                  </li>
                ))}
              </ul>
            </>
          )}

        </div>
      </div>
    </div>
  );
}