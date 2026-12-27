import { useEffect, useRef, useState } from "react";

import { uploadAdministrationImage } from "../../services/websiteSettingService";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 10 * 1024 * 1024;

export default function AdministrationImageCard({ image, onUploaded }) {
    const inputRef = useRef(null);
    const [selected, setSelected] = useState(null); // { file, previewUrl }
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState(null); // { error, text }

    // Release the local preview when it is replaced or the page closes
    useEffect(() => {
        if (!selected) return undefined;
        return () => URL.revokeObjectURL(selected.previewUrl);
    }, [selected]);

    const clearSelection = () => {
        setSelected(null);
        if (inputRef.current) inputRef.current.value = "";
    };

    const handleSelect = (e) => {
        const file = e.target.files[0];
        setStatus(null);

        if (!file) {
            setSelected(null);
            return;
        }

        if (!ALLOWED_TYPES.includes(file.type) || file.size > MAX_SIZE) {
            clearSelection();
            setStatus({
                error: true,
                text: "Please choose a JPG, PNG or WebP image up to 10 MB.",
            });
            return;
        }

        setSelected({ file, previewUrl: URL.createObjectURL(file) });
    };

    const handleUpload = async () => {
        try {
            setUploading(true);
            setStatus(null);

            const data = await uploadAdministrationImage(selected.file);

            onUploaded(data.administrationImage);
            clearSelection();
            setStatus({
                error: false,
                text: "Saved. The Administration page now shows this image.",
            });
        } catch (err) {
            setStatus({
                error: true,
                text: err.response?.data?.message || "Image upload failed.",
            });
        } finally {
            setUploading(false);
        }
    };

    const previewUrl = selected?.previewUrl || image?.url;

    return (
        <div className="settings-card">
            <h3>Administration Page Image</h3>

            <p className="administration-image-help">
                Reporting structure shown on the public Administration page.
                JPG, PNG or WebP, up to 10 MB.
            </p>

            <div className="form-group">
                <label htmlFor="administration-image">Select Image</label>

                <input
                    id="administration-image"
                    ref={inputRef}
                    type="file"
                    accept={ALLOWED_TYPES.join(",")}
                    disabled={uploading}
                    onChange={handleSelect}
                />
            </div>

            {previewUrl ? (
                <figure className="administration-image-preview">
                    <figcaption>
                        {selected ? "Preview (not saved yet)" : "Current image"}
                    </figcaption>
                    <img src={previewUrl} alt="Administration reporting structure" />
                </figure>
            ) : (
                <p className="administration-image-help mt-3">
                    No image uploaded yet. The website shows its built-in default.
                </p>
            )}

            <button
                type="button"
                className="save-btn"
                disabled={!selected || uploading}
                onClick={handleUpload}
            >
                {uploading ? "Uploading..." : "Upload & Save Image"}
            </button>

            {status && (
                <p
                    role="status"
                    className={`administration-image-status${status.error ? " error" : ""}`}
                >
                    {status.text}
                </p>
            )}
        </div>
    );
}
