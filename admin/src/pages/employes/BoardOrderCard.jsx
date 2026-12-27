import { useEffect, useState } from "react";
import { FaArrowDown, FaArrowUp } from "react-icons/fa";

import {
  getBoardMembers,
  reorderEmployees,
} from "../../services/employeeService";
import { moveItem } from "../../utils/moveItem";
import { toast } from "../../utils/toast";

export default function BoardOrderCard({ onSaved }) {
  const [members, setMembers] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getBoardMembers()
      .then(setMembers)
      .catch(() => toast.error("Failed to load the Board of Directors."));
  }, []);

  const move = async (index, offset) => {
    const previous = members;
    const next = moveItem(members, index, offset);

    setMembers(next);
    setSaving(true);

    try {
      await reorderEmployees(next.map((member) => member._id));
      toast.success("Board order saved.");
      onSaved();
    } catch (err) {
      setMembers(previous);
      toast.error(err.response?.data?.message || "Failed to save the order.");
    } finally {
      setSaving(false);
    }
  };

  if (members.length < 2) return null;

  return (
    <section className="board-order-card">
      <h3>Board of Directors Order</h3>
      <p>Top to bottom, as shown on the public Administration page.</p>

      <ol>
        {members.map((member, index) => (
          <li key={member._id}>
            <div>
              <strong>{member.fullName}</strong>
              <small>{member.designation}</small>
            </div>

            <button
              type="button"
              className="order-btn"
              aria-label={`Move ${member.fullName} up`}
              disabled={saving || index === 0}
              onClick={() => move(index, -1)}
            >
              <FaArrowUp />
            </button>

            <button
              type="button"
              className="order-btn"
              aria-label={`Move ${member.fullName} down`}
              disabled={saving || index === members.length - 1}
              onClick={() => move(index, 1)}
            >
              <FaArrowDown />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
