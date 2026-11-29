import axios from "axios";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type HomeImageSection = "slider" | "news" | "projects" | "partners";
export type HomeImages = Record<HomeImageSection, string[]>;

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

const HomeImagesContext = createContext<HomeImages>(defaultHomeImages);

export const HomeImagesProvider = ({ children }: { children: ReactNode }) => {
  const [images, setImages] = useState<HomeImages>(defaultHomeImages);

  useEffect(() => {
    let isMounted = true;
    axios.get("/home-content/images")
      .then((response) => {
        if (isMounted && response.data?.images) setImages(response.data.images);
      })
      .catch(() => {
        // الصور الافتراضية تظل ظاهرة إذا تعذر الوصول للخادم.
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <HomeImagesContext.Provider value={images}>
      {children}
    </HomeImagesContext.Provider>
  );
};

export const useHomeImages = () => useContext(HomeImagesContext);
