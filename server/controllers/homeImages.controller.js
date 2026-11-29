import fs from "fs";
import HomeImages from "../models/HomeImages.schema.js";

export const defaultHomeImages = {
  slider: ["/img/1.jpg", "/img/2.jpg", "/img/3.jpg"],
  news: ["/img/aytam.jpg", "/img/salla.jpg", "/img/nama.jpeg"],
  projects: [
    "/img/كفالة.png",
    "/img/sala.jpg",
    "/img/ماء.jpg",
    "/img/مشروع الحقيبة المدرسية.jpg",
    "/img/مشروع توزيع اللحوم.jpg",
    "/img/كسوة الشتاء.jpg",
    "/img/SLID 2.jpg",
    "/img/tmor.jpg",
    "/img/condition.jpg",
  ],
  partners: [
    "/contributer/card1.jpg",
    "/contributer/card2.webp",
    "/contributer/card3.jpg",
    "/contributer/card4.png",
    "/contributer/card5.jpg",
    "/contributer/card6.jpg",
    "/contributer/card7.webp",
    "/contributer/maher.jpg",
    "/contributer/ehsan.JPG",
    "/contributer/wakf.jpg",
  ],
};

const normalizeImages = (storedImages) => Object.fromEntries(
  Object.entries(defaultHomeImages).map(([section, defaults]) => [
    section,
    defaults.map((fallback, index) => storedImages?.[section]?.[index] || fallback),
  ]),
);

export const validateHomeImageSlot = (req, res, next) => {
  const { section, index } = req.params;
  const numericIndex = Number(index);
  const sectionDefaults = defaultHomeImages[section];

  if (!sectionDefaults || !Number.isInteger(numericIndex)) {
    return res.status(400).json({ error: "مكان الصورة غير صالح" });
  }
  if (numericIndex < 0 || numericIndex >= sectionDefaults.length) {
    return res.status(400).json({ error: "رقم الصورة غير صالح" });
  }

  req.homeImageSection = section;
  req.homeImageIndex = numericIndex;
  next();
};

export const getHomeImages = async (_req, res) => {
  try {
    const storedImages = await HomeImages.findOne({ key: "home" }).lean();
    return res.status(200).json({
      success: true,
      images: normalizeImages(storedImages),
    });
  } catch (error) {
    console.error("Error loading home images:", error.message);
    return res.status(500).json({ error: "تعذر تحميل صور الصفحة الرئيسية" });
  }
};

export const updateHomeImage = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "برجاء اختيار صورة" });

  try {
    let homeImages = await HomeImages.findOne({ key: "home" });
    if (!homeImages) {
      homeImages = new HomeImages({ key: "home", ...defaultHomeImages });
    }

    const { homeImageSection: section, homeImageIndex: index } = req;
    const imageUrl = `/uploads/home-content/${section}/${req.file.filename}`;
    const sectionImages = normalizeImages(homeImages)[section];
    sectionImages[index] = imageUrl;
    homeImages[section] = sectionImages;
    homeImages.markModified(section);
    await homeImages.save();

    return res.status(200).json({
      success: true,
      message: "تم تحديث الصورة بنجاح",
      images: normalizeImages(homeImages),
    });
  } catch (error) {
    try {
      await fs.promises.unlink(req.file.path);
    } catch (cleanupError) {
      if (cleanupError.code !== "ENOENT") {
        console.error("Failed to clean failed home image upload:", cleanupError.message);
      }
    }
    console.error("Error updating home image:", error.message);
    return res.status(500).json({ error: "تعذر حفظ الصورة الجديدة" });
  }
};
