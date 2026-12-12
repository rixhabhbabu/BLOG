import cloudinary from "../config/cloudinary.config.js";
import { Readable } from "stream";
import ApiError from "./ApiError.js";

const detectImageMime = (buffer) => {
    if (!Buffer.isBuffer(buffer)) return null;
    if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
    if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
    if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "image/webp";
    return null;
};

const uploadToCloudinary = (buffer, declaredMime) => {
    const detectedMime = detectImageMime(buffer);
    if (!detectedMime || detectedMime !== declaredMime) {
        throw new ApiError(400, "The uploaded file is not a valid JPEG, PNG, or WebP image.");
    }

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "blog_images",
                resource_type: "image",
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        Readable.from(buffer).pipe(stream);
    });
};

export default uploadToCloudinary;
