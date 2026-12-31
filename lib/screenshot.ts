export const MAX_SCREENSHOT_BYTES = 4 * 1024 * 1024;

export function detectImage(b: Uint8Array) {
    const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (png.every((v, i) => b[i] === v)) return { ext: "png", type: "image/png" };
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
    return null;
}