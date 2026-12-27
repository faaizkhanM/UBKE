import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  FaArrowDown,
  FaArrowUp,
  FaEdit,
  FaPlus,
  FaTrash,
} from "react-icons/fa";

import AdminLayout from "../../layouts/AdminLayout";
import {
  deleteEquipment,
  getEquipments,
  reorderEquipments,
} from "../../services/equipmentService";
import { moveItem } from "../../utils/moveItem";
import { toast } from "../../utils/toast";

import "../employes/Employees.css";

export default function Equipment() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getEquipments()
      .then(setItems)
      .catch((err) =>
        toast.error(err.response?.data?.message || "Failed to load equipment.")
      )
      .finally(() => setLoading(false));
  }, []);

  const move = async (index, offset) => {
    const previous = items;
    const next = moveItem(items, index, offset);

    setItems(next);
    setBusy(true);

    try {
      await reorderEquipments(next.map((item) => item._id));
      toast.success("Order saved.");
    } catch (err) {
      setItems(previous);
      toast.error(err.response?.data?.message || "Failed to save the order.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (item) => {
    const result = await Swal.fire({
      title: `Delete ${item.name}?`,
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Delete",
    });

    if (!result.isConfirmed) return;

    setBusy(true);

    try {
      await deleteEquipment(item._id);
      setItems((prev) => prev.filter((other) => other._id !== item._id));
      toast.success("Equipment deleted successfully.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminLayout>
      <div className="employees-page">
        <div className="employees-header">
          <div>
            <h2>Equipment</h2>
            <p>Shown on the Home and Operations pages, in this order.</p>
          </div>

          <button className="add-btn" onClick={() => navigate("/equipment/add")}>
            <FaPlus />
            Add Equipment
          </button>
        </div>

        <div className="employee-table">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Image</th>
                <th>Name</th>
                <th>Status</th>
                <th>Specs</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading || items.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    {loading ? "Loading..." : "No Equipment Found"}
                  </td>
                </tr>
              ) : (
                items.map((item, index) => (
                  <tr key={item._id}>
                    <td>
                      <button
                        className="order-btn"
                        aria-label={`Move ${item.name} up`}
                        disabled={busy || index === 0}
                        onClick={() => move(index, -1)}
                      >
                        <FaArrowUp />
                      </button>

                      <button
                        className="order-btn"
                        aria-label={`Move ${item.name} down`}
                        disabled={busy || index === items.length - 1}
                        onClick={() => move(index, 1)}
                      >
                        <FaArrowDown />
                      </button>
                    </td>

                    <td>
                      {item.image?.url ? (
                        <img
                          src={item.image.url}
                          alt=""
                          className="employee-avatar"
                        />
                      ) : (
                        "No image"
                      )}
                    </td>

                    <td>{item.name}</td>

                    <td>
                      <span
                        className={
                          item.status === "Operational"
                            ? "badge active"
                            : "badge inactive"
                        }
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>{item.specs.length}</td>

                    <td>
                      <button
                        className="edit-btn"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => navigate(`/equipment/edit/${item._id}`)}
                      >
                        <FaEdit />
                      </button>

                      <button
                        className="delete-btn"
                        aria-label={`Delete ${item.name}`}
                        disabled={busy}
                        onClick={() => handleDelete(item)}
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
