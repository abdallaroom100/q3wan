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

export const defaultHomeContent = {
  news: [
    {
      title: "بفضل الله ثم بدعمكم تم تحويل مبلغ كفالة الايتام لشهر يوليو 2026م",
      text: "",
    },
    {
      title: "مشروع الحقيبة المدرسية لنرتقي بأيتامنا في سلم العلم",
      text: "",
    },
    {
      title: "دعمكم نماء وعطاء وصدقة وصله",
      text: "ضاعف الله أجر كل من أنفق وبذل",
    },
  ],
  projects: [
    { title: "كفالة الأيتام", cost: "معدل 3600 ريال سنويا", beneficiaries: "فئة الأيتام حسب المعايير", card: "تحويل بنكي", period: "فترة الصرف شهرياً" },
    { title: "السلة الغذائية", cost: "معدل 60 الف ريال كل شهرين", beneficiaries: "جميع الأسر", card: "بطاقات العثيم", period: "فترة الصرف كل شهرين" },
    { title: "مشروع سقيا الماء", cost: "معدل 40 الف ريال سنويا", beneficiaries: "المناطق المحتاجة", card: "تنفيذ مباشر", period: "يومي" },
    { title: "الكسوة و الحقيبة المدرسية", cost: "معدل 400 ريال لكل يتيم", beneficiaries: "الطلاب المحتاجين", card: "تحويل بنكي", period: "بداية العام الدراسي" },
    { title: "توزيع اللحوم", cost: "معدل 700 ذبيحة سنويا", beneficiaries: "الأسر المحتاجة", card: "توزيع مباشر", period: "كل شهرين" },
    { title: "كسوة الشتاء", cost: "معدل 20 الف ريال سنويا", beneficiaries: "الأسر المحتاجة", card: "توزيع مباشر", period: "مرة واحدة سنوياً" },
    { title: "كسوة العيد", cost: "معدل 500 ريال لكل يتيم", beneficiaries: "الأيتام", card: "تحويل بنكي", period: "مرة واحدة سنوياً" },
    { title: "توزيع التمور", cost: "كمية التمور الموزعة: 5600 كيلو جرام", beneficiaries: "الأسر المحتاجة", card: "تنفيذ مباشر", period: "مرة واحدة سنوياً" },
    { title: "توزيع الأجهزة الكهربائية وصيانتها", cost: "معدل 30 الف ريال سنويا", beneficiaries: "الأسر المحتاجة", card: "تنفيذ مباشر", period: "مرة واحدة سنوياً" },
  ],
};

const normalizeImages = (storedImages) => Object.fromEntries(
  Object.entries(defaultHomeImages).map(([section, defaults]) => [
    section,
    defaults.map((fallback, index) => storedImages?.[section]?.[index] || fallback),
  ]),
);

const normalizeContent = (storedContent) => ({
  news: defaultHomeContent.news.map((fallback, index) => ({
    ...fallback,
    ...(storedContent?.newsContent?.[index]?.toObject?.() || storedContent?.newsContent?.[index] || {}),
  })),
  projects: defaultHomeContent.projects.map((fallback, index) => ({
    ...fallback,
    ...(storedContent?.projectsContent?.[index]?.toObject?.() || storedContent?.projectsContent?.[index] || {}),
  })),
});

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
      content: normalizeContent(storedImages),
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
      homeImages = new HomeImages({
        key: "home",
        ...defaultHomeImages,
        newsContent: defaultHomeContent.news,
        projectsContent: defaultHomeContent.projects,
      });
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
      content: normalizeContent(homeImages),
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

const editableContentFields = {
  news: ["title", "text"],
  projects: ["title", "cost", "beneficiaries", "card", "period"],
};

export const updateHomeContent = async (req, res) => {
  const { section, index } = req.params;
  const numericIndex = Number(index);
  const fields = editableContentFields[section];
  const defaults = defaultHomeContent[section];

  if (!fields || !Number.isInteger(numericIndex) || numericIndex < 0 || numericIndex >= defaults.length) {
    return res.status(400).json({ error: "مكان النص غير صالح" });
  }

  const submittedContent = {};
  for (const field of fields) {
    if (typeof req.body[field] === "string") {
      submittedContent[field] = req.body[field].trim().slice(0, 500);
    }
  }
  if (Object.keys(submittedContent).length === 0) {
    return res.status(400).json({ error: "لم يتم إرسال نص صالح للتحديث" });
  }

  try {
    let homeImages = await HomeImages.findOne({ key: "home" });
    if (!homeImages) {
      homeImages = new HomeImages({
        key: "home",
        ...defaultHomeImages,
        newsContent: defaultHomeContent.news,
        projectsContent: defaultHomeContent.projects,
      });
    }

    const normalizedContent = normalizeContent(homeImages);
    normalizedContent[section][numericIndex] = {
      ...normalizedContent[section][numericIndex],
      ...submittedContent,
    };
    const modelField = section === "news" ? "newsContent" : "projectsContent";
    homeImages[modelField] = normalizedContent[section];
    homeImages.markModified(modelField);
    await homeImages.save();

    return res.status(200).json({
      success: true,
      message: "تم تحديث النص بنجاح",
      images: normalizeImages(homeImages),
      content: normalizeContent(homeImages),
    });
  } catch (error) {
    console.error("Error updating home content:", error.message);
    return res.status(500).json({ error: "تعذر حفظ النص الجديد" });
  }
};
