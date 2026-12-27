import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaPlus, FaTrash } from "react-icons/fa";

import { IMAGE_ACCEPT, useImageFile } from "../../hooks/useImageFile";
import AdminLayout from "../../layouts/AdminLayout";
import {
  createEquipment,
  getEquipment,
  updateEquipment,
} from "../../services/equipmentService";
import { toast } from "../../utils/toast";

import "../employes/Employees.css";

const STATUSES = ["Operational", "Under Maintenance", "Out of Service"];

const EMPTY_FORM = {
  name: "",
  status: STATUSES[0],
  description: "",
  applications: "",
  specs: [],
};

// Used for both adding (no :id) and editing
export default function EquipmentForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState(EMPTY_FORM);
  const [currentImage, setCurrentImage] = useState("");
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const { file, previewUrl, selectImage } = useImageFile();

  useEffect(() => {
    if (!id) return;

    getEquipment(id)
      .then((item) => {
        setForm({
          name: item.name,
          status: item.status,
          description: item.description,
          applications: item.applications.join("\n"),
          specs: item.specs,
        });
        setCurrentImage(item.image?.url || "");
        setLoading(false);
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Failed to load equipment.");
        navigate("/equipment");
      });
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const setSpecs = (update) =>
    setForm((prev) => ({ ...prev, specs: update(prev.specs) }));

  const changeSpec = (index, key, value) =>
    setSpecs((specs) =>
      specs.map((spec, i) => (i === index ? { ...spec, [key]: value } : spec))
    );

  const handleSubmit = async (e) => {
    e.preventDefault();

    const applications = form.applications
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    // Rows left completely empty are ignored
    const specs = form.specs.filter(
      (spec) => spec.label.trim() || spec.value.trim()
    );

    if (specs.some((spec) => !spec.label.trim() || !spec.value.trim())) {
      toast.error("Each specification needs both a label and a value.");
      return;
    }

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("status", form.status);
    formData.append("description", form.description);
    formData.append("applications", JSON.stringify(applications));
    formData.append("specs", JSON.stringify(specs));
    if (file) formData.append("image", file);

    try {
      setSaving(true);

      const data = id
        ? await updateEquipment(id, formData)
        : await createEquipment(formData);

      toast.success(data.message);
      navigate("/equipment");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save equipment.");
      setSaving(false);
    }
  };

  const image = previewUrl || currentImage;

  return (
    <AdminLayout>
      <div className="employee-form-page">
        <div className="employee-form-card">
          <h2>{id ? "Edit Equipment" : "Add Equipment"}</h2>
          <p>Shown in the Equipment section of the public website.</p>

          {loading ? (
            <p>Loading...</p>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="employee-form-section">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label htmlFor="equipment-name">Name</label>
                    <input
                      id="equipment-name"
                      className="form-control"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="equipment-status">Status</label>
                    <select
                      id="equipment-status"
                      className="form-select"
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      {STATUSES.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-12 mb-3">
                    <label htmlFor="equipment-description">Description</label>
                    <textarea
                      id="equipment-description"
                      className="form-control"
                      rows="4"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-12 mb-3">
                    <label htmlFor="equipment-applications">
                      Applications (one per line)
                    </label>
                    <textarea
                      id="equipment-applications"
                      className="form-control"
                      rows="4"
                      name="applications"
                      value={form.applications}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="employee-form-section">
                <h4>Specifications</h4>

                {form.specs.map((spec, index) => (
                  <div className="d-flex gap-2 mb-2" key={index}>
                    <input
                      className="form-control"
                      aria-label={`Specification ${index + 1} label`}
                      placeholder="Label, e.g. Capacity"
                      value={spec.label}
                      onChange={(e) => changeSpec(index, "label", e.target.value)}
                    />

                    <input
                      className="form-control"
                      aria-label={`Specification ${index + 1} value`}
                      placeholder="Value, e.g. 20 tons"
                      value={spec.value}
                      onChange={(e) => changeSpec(index, "value", e.target.value)}
                    />

                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      aria-label={`Remove specification ${index + 1}`}
                      onClick={() =>
                        setSpecs((specs) => specs.filter((_, i) => i !== index))
                      }
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() =>
                    setSpecs((specs) => [...specs, { label: "", value: "" }])
                  }
                >
                  <FaPlus /> Add Specification
                </button>
              </div>

              <div className="employee-form-section">
                <label htmlFor="equipment-image">
                  Image (JPG, PNG or WebP, up to 10 MB)
                </label>
                <input
                  id="equipment-image"
                  type="file"
                  className="form-control"
                  accept={IMAGE_ACCEPT}
                  onChange={selectImage}
                />

                {image && (
                  <img
                    src={image}
                    alt="Equipment preview"
                    className="img-fluid rounded mt-3"
                    style={{ maxHeight: 280 }}
                  />
                )}
              </div>

              <div className="employee-form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate("/equipment")}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-warning"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Equipment"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
