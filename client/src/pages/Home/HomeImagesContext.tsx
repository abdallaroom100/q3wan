import axios from "axios";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type HomeImageSection = "slider" | "news" | "projects" | "partners";
export type HomeImages = Record<HomeImageSection, string[]>;
export type NewsContent = { title: string; text: string };
export type ProjectContent = {
  title: string;
  cost: string;
  beneficiaries: string;
  card: string;
  period: string;
};
export type HomeTextContent = {
  news: NewsContent[];
  projects: ProjectContent[];
};

export const defaultHomeImages: HomeImages = {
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

export const defaultHomeContent: HomeTextContent = {
  news: [
    { title: "بفضل الله ثم بدعمكم تم تحويل مبلغ كفالة الايتام لشهر يوليو 2026م", text: "" },
    { title: "مشروع الحقيبة المدرسية لنرتقي بأيتامنا في سلم العلم", text: "" },
    { title: "دعمكم نماء وعطاء وصدقة وصله", text: "ضاعف الله أجر كل من أنفق وبذل" },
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

const HomeImagesContext = createContext<{
  images: HomeImages;
  content: HomeTextContent;
}>({ images: defaultHomeImages, content: defaultHomeContent });

export const HomeImagesProvider = ({ children }: { children: ReactNode }) => {
  const [images, setImages] = useState<HomeImages>(defaultHomeImages);
  const [content, setContent] = useState<HomeTextContent>(defaultHomeContent);

  useEffect(() => {
    let isMounted = true;
    axios.get("/home-content/images")
      .then((response) => {
        if (!isMounted) return;
        if (response.data?.images) setImages(response.data.images);
        if (response.data?.content) setContent(response.data.content);
      })
      .catch(() => {
        // الصور الافتراضية تظل ظاهرة إذا تعذر الوصول للخادم.
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <HomeImagesContext.Provider value={{ images, content }}>
      {children}
    </HomeImagesContext.Provider>
  );
};

export const useHomeImages = () => useContext(HomeImagesContext).images;
export const useHomeTextContent = () => useContext(HomeImagesContext).content;
