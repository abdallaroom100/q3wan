import { Router } from "express";
import multer from "multer";
import path, { dirname } from "path";
import fs from "fs/promises";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";
import { protectedAdminRoute } from "../utils/protectedRoute.js";
import {
  getHomeImages,
  updateHomeContent,
  updateHomeImage,
  validateHomeImageSlot,
} from "../controllers/homeImages.controller.js";

const router = Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const uploadRoot = process.env.DEV_MODE === "true"
  ? path.join(__dirname, "../uploads/home-content")
  : "/home/ubuntu/gdrive/uploads/home-content";

const storage = multer.diskStorage({
  destination: async (req, _file, cb) => {
    try {
      const destination = path.join(uploadRoot, req.homeImageSection);
      await fs.mkdir(destination, { recursive: true });
      cb(null, destination);
    } catch (error) {
      cb(error);
    }
  },
  filename: (_req, file, cb) => {
    cb(null, `${uuidv4()}${path.extname(file.originalname).toLowerCase()}`);
  },
});

const imageUpload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    const isAllowed = allowedTypes.includes(file.mimetype);
    cb(isAllowed ? null : new Error("فقط صور JPG وPNG وWEBP وGIF مسموح بها"), isAllowed);
  },
}).single("image");

const uploadHomeImage = (req, res, next) => {
  imageUpload(req, res, (error) => {
    if (error) return res.status(400).json({ error: error.message });
    next();
  });
};

router.get("/images", getHomeImages);
router.patch(
  "/images/:section/:index",
  protectedAdminRoute,
  validateHomeImageSlot,
  uploadHomeImage,
  updateHomeImage,
);
router.patch(
  "/content/:section/:index",
  protectedAdminRoute,
  updateHomeContent,
);

export default router;
