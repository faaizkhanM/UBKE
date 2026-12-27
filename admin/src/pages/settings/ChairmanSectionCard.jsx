import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";

import { IMAGE_ACCEPT, useImageFile } from "../../hooks/useImageFile";
import { getBoardMembers } from "../../services/employeeService";
import {
    deleteChairmanSection,
    updateChairmanSection,
} from "../../services/websiteSettingService";
import { toast } from "../../utils/toast";

const toForm = (section) => ({
    heading: section?.heading || "Chairman's Section",
    name: section?.name || "",
    title: section?.title || "",
    message: section?.message || "",
    visible: section?.visible !== false,
});

export default function ChairmanSectionCard({ initialSection }) {
    const inputRef = useRef(null);
    const [section, setSection] = useState(initialSection);
    const [form, setForm] = useState(() => toForm(initialSection));
    const [employee, setEmployee] = useState(null);
    const [busy, setBusy] = useState(false);
    const { file, previewUrl, selectImage, clearImage } = useImageFile();

    // Until the first save the website shows the Chairman's employee record,
    // so start the form from the same content
    useEffect(() => {
        getBoardMembers()
            .then((members) => {
                const chairman = members.find((m) =>
                    /^chairman/i.test(m.designation)
                );

                if (!chairman) return;
                setEmployee(chairman);

                if (!initialSection?.saved) {
                    setForm((prev) => ({
                        ...prev,
                        name: prev.name || chairman.fullName,
                        title: prev.title || chairman.designation,
                        message: prev.message || chairman.message || "",
                    }));
                }
            })
            .catch(() => toast.error("Failed to load the Chairman's record."));
    }, [initialSection]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const run = async (action, fallbackMessage) => {
        try {
            setBusy(true);
            const data = await action();

            setSection(data.chairmanSection);
            setForm(toForm(data.chairmanSection));
            clearImage();
            if (inputRef.current) inputRef.current.value = "";
            toast.success(data.message);
        } catch (err) {
            toast.error(err.response?.data?.message || fallbackMessage);
        } finally {
            setBusy(false);
        }
    };

    const save = (removeImage = false) => {
        const formData = new FormData();

        Object.entries(form).forEach(([key, value]) =>
            formData.append(key, value)
        );

        if (removeImage) formData.append("removeImage", "true");
        else if (file) formData.append("chairmanImage", file);

        return run(
            () => updateChairmanSection(formData),
            "Failed to save the Chairman's Section."
        );
    };

    const handleDelete = async () => {
        const result = await Swal.fire({
            title: "Delete Chairman's Section?",
            text: "Its text and image are removed and it is hidden from the website. You can fill it in again later.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Delete",
        });

        if (result.isConfirmed) {
            run(deleteChairmanSection, "Failed to delete the Chairman's Section.");
        }
    };

    const image = previewUrl || section?.image?.url || employee?.profileImage;
    const imageCaption = previewUrl
        ? "Preview (not saved yet)"
        : section?.image?.url
          ? "Current image"
          : "Using the photo from the employee record";

    return (
        <div className="settings-card">
            <h3>Chairman's Section</h3>

            <p className="administration-image-help">
                Shown below Executive Leadership on the public Administration
                page.
            </p>

            <div className="settings-grid">
                <div className="form-group">
                    <label htmlFor="chairman-heading">Heading</label>
                    <input
                        id="chairman-heading"
                        name="heading"
                        value={form.heading}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="chairman-name">Name</label>
                    <input
                        id="chairman-name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="chairman-title">Title</label>
                    <input
                        id="chairman-title"
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="chairman-image">
                        Image (JPG, PNG or WebP, up to 10 MB)
                    </label>
                    <input
                        id="chairman-image"
                        ref={inputRef}
                        type="file"
                        accept={IMAGE_ACCEPT}
                        disabled={busy}
                        onChange={selectImage}
                    />
                </div>
            </div>

            <div className="form-group mt-3">
                <label htmlFor="chairman-message">Message / Bio</label>
                <textarea
                    id="chairman-message"
                    name="message"
                    rows="6"
                    value={form.message}
                    onChange={handleChange}
                />
            </div>

            <div className="form-check mt-3">
                <input
                    id="chairman-visible"
                    className="form-check-input"
                    type="checkbox"
                    name="visible"
                    checked={form.visible}
                    onChange={handleChange}
                />
                <label
                    className="form-check-label text-dark"
                    htmlFor="chairman-visible"
                >
                    Show this section on the website
                </label>
            </div>

            {image && (
                <figure className="administration-image-preview">
                    <figcaption>{imageCaption}</figcaption>
                    <img src={image} alt={form.name || "Chairman"} />
                </figure>
            )}

            <div className="d-flex flex-wrap align-items-center gap-3 mt-4">
                <button
                    type="button"
                    className="save-btn mt-0"
                    disabled={busy}
                    onClick={() => save()}
                >
                    {busy ? "Saving..." : "Save Chairman's Section"}
                </button>

                {section?.image?.url && (
                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        disabled={busy}
                        onClick={() => save(true)}
                    >
                        Remove Image
                    </button>
                )}

                <button
                    type="button"
                    className="btn btn-outline-danger"
                    disabled={busy}
                    onClick={handleDelete}
                >
                    Delete Section
                </button>
            </div>
        </div>
    );
}
