export interface OptimizedImageResult {
    dataUrl: string;
    width: number;
    height: number;
    sizeBytes: number;
}

const MAX_MEGAPIXELS = 12_000_000; // 12 MP (ej. 4000 x 3000)
const TARGET_MAX_BYTES = 2.2 * 1024 * 1024; // ~2.2 MB para conservar detalle nítido sin pesar 20 MB
const INITIAL_QUALITY = 0.86;
const MIN_QUALITY = 0.70;

export function estimateDataUrlBytes(dataUrl: string): number {
    const base64Index = dataUrl.indexOf(',');
    const base64 = base64Index >= 0 ? dataUrl.slice(base64Index + 1) : dataUrl;
    return Math.round((base64.length * 3) / 4);
}

export function formatFileSize(bytes?: number): string {
    if (!bytes || bytes <= 0) {
        return '';
    }
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(0)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = err => reject(err);
        img.src = src;
    });
}

export function readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

export async function optimizeImageSource(
    source: File | string,
    maxPixels: number = MAX_MEGAPIXELS
): Promise<OptimizedImageResult> {
    const rawDataUrl = typeof source === 'string' ? source : await readFileAsDataUrl(source);
    const img = await loadImageElement(rawDataUrl);

    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;
    const totalPixels = width * height;

    if (totalPixels > maxPixels) {
        const scale = Math.sqrt(maxPixels / totalPixels);
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        return {
            dataUrl: rawDataUrl,
            width,
            height,
            sizeBytes: estimateDataUrlBytes(rawDataUrl),
        };
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    let quality = INITIAL_QUALITY;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);
    let sizeBytes = estimateDataUrlBytes(dataUrl);

    while (sizeBytes > TARGET_MAX_BYTES && quality > MIN_QUALITY) {
        quality = Math.max(MIN_QUALITY, Number((quality - 0.05).toFixed(2)));
        dataUrl = canvas.toDataURL('image/jpeg', quality);
        sizeBytes = estimateDataUrlBytes(dataUrl);
    }

    return {
        dataUrl,
        width,
        height,
        sizeBytes,
    };
}
