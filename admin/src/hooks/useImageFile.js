import { useEffect, useState } from "react";

import { toast } from "../utils/toast";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 10 * 1024 * 1024;

export const IMAGE_ACCEPT = ALLOWED_TYPES.join(",");

// Validated image selection with a local preview URL
export function useImageFile() {
  const [selected, setSelected] = useState(null); // { file, previewUrl }

  // Release the preview when it is replaced or the page closes
  useEffect(() => {
    if (!selected) return undefined;
    return () => URL.revokeObjectURL(selected.previewUrl);
  }, [selected]);

  const selectImage = (e) => {
    const file = e.target.files[0];

    if (file && (!ALLOWED_TYPES.includes(file.type) || file.size > MAX_SIZE)) {
      toast.error("Please choose a JPG, PNG or WebP image up to 10 MB.");
      e.target.value = "";
      setSelected(null);
      return;
    }

    setSelected(file ? { file, previewUrl: URL.createObjectURL(file) } : null);
  };

  return {
    file: selected?.file,
    previewUrl: selected?.previewUrl,
    selectImage,
    clearImage: () => setSelected(null),
  };
}
