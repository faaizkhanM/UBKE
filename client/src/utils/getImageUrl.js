const rawApiUrl = (import.meta.env.VITE_API_URL || "/api").trim();
const API_URL = rawApiUrl.endsWith("/") ? rawApiUrl.slice(0, -1) : rawApiUrl;

export function getImageUrl(image) {
    if (!image) {
        return "/placeholder-image.svg";
    }

    // Already a URL
    if (typeof image === "string") {
        if (image.startsWith("http")) {
            return image;
        }

        const cleanPath = image.replace(/\\/g, "/").replace(/^\/+/, "");
        return `${API_URL}/${cleanPath}`;
    }

    // Object support
    if (typeof image === "object") {
        if (image.url) {
            return image.url;
        }

        if (image.path) {
            const cleanPath = image.path.replace(/\\/g, "/").replace(/^\/+/, "");
            return `${API_URL}/${cleanPath}`;
        }

        if (image.secure_url) {
            return image.secure_url;
        }
    }

    console.error("Invalid image:", image);
    return "/placeholder-image.svg";
}