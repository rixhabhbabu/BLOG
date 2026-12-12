import multer from "multer";
import path from "node:path";
import ApiError from "../utils/ApiError.js";

const storage = multer.memoryStorage();
const supportedMimeExtensions = new Map([
    ["image/jpeg", new Set([".jpg", ".jpeg"])],
    ["image/png", new Set([".png"])],
    ["image/webp", new Set([".webp"])]
]);

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
        fields: 10,
        parts: 12
    },
    fileFilter: (req, file, cb) => {
        const allowedExtensions = supportedMimeExtensions.get(file.mimetype);
        const extension = path.extname(file.originalname || "").toLowerCase();

        if (allowedExtensions?.has(extension)) {
            cb(null, true);
        } else {
            cb(new ApiError(400, "Upload a JPEG, PNG, or WebP image."));
        }
    },
});

export default upload;
