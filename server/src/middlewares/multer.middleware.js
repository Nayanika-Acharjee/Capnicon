
import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, "public/temp");
    },

    filename(req, file, cb) {
        cb(
            null,
            `${Date.now()}${path.extname(file.originalname).toLowerCase()}`
        );
    },
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
    ];

    if (!allowedTypes.includes(file.mimetype)) {
        return cb(
            new Error("Only JPG, PNG, WEBP and GIF images are allowed"),
            false
        );
    }

    cb(null, true);
};

const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024,
    },
    fileFilter,
});

export default upload;