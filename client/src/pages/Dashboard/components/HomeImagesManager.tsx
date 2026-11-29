import axios from "axios";
import { CheckCircle2, ImageIcon, Loader2, Save, UploadCloud } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  defaultHomeImages,
  defaultHomeContent,
  type HomeImages,
  type HomeImageSection,
  type HomeTextContent,
  type ProjectContent,
} from "../../Home/HomeImagesContext";

const sections: Array<{
  key: HomeImageSection;
  title: string;
  description: string;
}> = [
  {
    key: "slider",
    title: "صور السلايدر الرئيسي",
    description: "الصور الكبيرة التي تظهر أعلى الصفحة الرئيسية",
  },
  {
    key: "news",
    title: "صور أحدث الأخبار",
    description: "صور بطاقات الأخبار المعروضة في الصفحة الرئيسية",
  },
  {
    key: "projects",
    title: "صور المشاريع",
    description: "صور بطاقات المشاريع والخدمات الخيرية",
  },
  {
    key: "partners",
    title: "شعارات الشركاء",
    description: "الشعارات الظاهرة داخل قسم شركاؤنا",
  },
];

const getSectionLayout = (section: HomeImageSection) => {
  if (section === "slider") return "flex flex-col items-center gap-8";
  if (section === "news") return "flex flex-wrap justify-center gap-8";
  if (section === "partners") return "flex flex-wrap justify-center gap-8";
  return "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6";
};

const getCardWidth = (section: HomeImageSection) => {
  if (section === "slider") return "w-[95%] md:w-[90%] lg:w-[80%]";
  if (section === "news") return "w-full max-w-[370px]";
  if (section === "partners") return "w-full max-w-[280px]";
  return "w-full";
};

const getPreviewStyle = (section: HomeImageSection) => {
  if (section === "slider") {
    return "h-[40vh] sm:h-[50vh] lg:h-[60vh] rounded-xl";
  }
  if (section === "news") return "h-[260px] lg:h-[320px] rounded-t-[32px]";
  if (section === "projects") return "h-64 rounded-t-2xl";
  return "w-[170px] h-[170px] md:w-[280px] md:h-[280px] mx-auto rounded-full border-2 border-[#3A3D6C] bg-white flex items-center justify-center";
};

const getImageStyle = (section: HomeImageSection, index: number) => {
  if (section === "slider") return "object-fill";
  if (section === "news") return "object-fill";
  if (section === "projects") return index === 7 ? "object-cover" : "object-fill";
  return "object-contain";
};

const HomeImagesManager = () => {
  const [images, setImages] = useState<HomeImages>(defaultHomeImages);
  const [content, setContent] = useState<HomeTextContent>(defaultHomeContent);
  const [files, setFiles] = useState<Record<string, File>>({});
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [savingTextKey, setSavingTextKey] = useState<string | null>(null);
  const previewsRef = useRef<Record<string, string>>({});

  const adminToken = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("admin") || "{}").token || "";
    } catch {
      return "";
    }
  }, []);

  useEffect(() => {
    axios.get("/home-content/images")
      .then((response) => {
        if (response.data?.images) setImages(response.data.images);
        if (response.data?.content) setContent(response.data.content);
      })
      .catch(() => toast.error("تعذر تحميل صور الصفحة الرئيسية"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    previewsRef.current = previews;
  }, [previews]);

  useEffect(() => () => {
    Object.values(previewsRef.current).forEach((preview) => URL.revokeObjectURL(preview));
  }, []);

  const selectImage = (section: HomeImageSection, index: number, file?: File) => {
    if (!file) return;
    const slotKey = `${section}-${index}`;
    if (previews[slotKey]) URL.revokeObjectURL(previews[slotKey]);
    setFiles((current) => ({ ...current, [slotKey]: file }));
    setPreviews((current) => ({
      ...current,
      [slotKey]: URL.createObjectURL(file),
    }));
  };

  const uploadImage = async (section: HomeImageSection, index: number) => {
    const slotKey = `${section}-${index}`;
    const file = files[slotKey];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);
    setUploadingKey(slotKey);
    try {
      const response = await axios.patch(
        `/home-content/images/${section}/${index}`,
        formData,
        { headers: { authorization: `Bearer ${adminToken}` } },
      );
      if (response.data?.images) setImages(response.data.images);
      if (previews[slotKey]) URL.revokeObjectURL(previews[slotKey]);
      setFiles((current) => {
        const next = { ...current };
        delete next[slotKey];
        return next;
      });
      setPreviews((current) => {
        const next = { ...current };
        delete next[slotKey];
        return next;
      });
      toast.success("تم تحديث الصورة بنجاح");
    } catch (error: any) {
      const status = error.response?.status;
      const serverMessage = error.response?.data?.error;
      if (serverMessage) {
        toast.error(serverMessage);
      } else if (!error.response) {
        toast.error("تعذر الاتصال بالسيرفر، تأكد أن الـbackend يعمل");
      } else if (status === 404) {
        toast.error("مسار رفع الصور غير متاح، أعد تشغيل السيرفر ثم حاول مرة أخرى");
      } else if (status === 401) {
        toast.error("انتهت جلسة الأدمن، سجل الدخول مرة أخرى");
      } else {
        toast.error(`تعذر تحديث الصورة (خطأ ${status || "غير معروف"})`);
      }
    } finally {
      setUploadingKey(null);
    }
  };

  const updateTextField = (
    section: "news" | "projects",
    index: number,
    field: string,
    value: string,
  ) => {
    setContent((current) => {
      if (section === "news") {
        return {
          ...current,
          news: current.news.map((item, itemIndex) => (
            itemIndex === index ? { ...item, [field]: value } : item
          )),
        };
      }
      return {
        ...current,
        projects: current.projects.map((item, itemIndex) => (
          itemIndex === index ? { ...item, [field]: value } : item
        )),
      };
    });
  };

  const saveText = async (section: "news" | "projects", index: number) => {
    const textKey = `${section}-${index}`;
    setSavingTextKey(textKey);
    try {
      const response = await axios.patch(
        `/home-content/content/${section}/${index}`,
        content[section][index],
        { headers: { authorization: `Bearer ${adminToken}` } },
      );
      if (response.data?.content) setContent(response.data.content);
      toast.success("تم تحديث النص بنجاح");
    } catch (error: any) {
      toast.error(error.response?.data?.error || "تعذر تحديث النص");
    } finally {
      setSavingTextKey(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-12 flex flex-col items-center justify-center min-h-[320px]">
        <Loader2 className="w-10 h-10 text-[#3A3D6C] animate-spin mb-4" />
        <p className="text-slate-600 text-lg">جاري تحميل الصور...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="bg-[#3A3D6C] border-b-4 border-[#8DC26F] rounded-2xl p-6 md:p-8 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <h1 className="!text-white text-2xl md:text-3xl font-bold mb-2">إدارة صور الصفحة الرئيسية</h1>
            <p className="text-white/80 text-base md:text-lg">
              غيّر صور الموقع من هنا، وستظهر الصورة الجديدة مباشرة في الصفحة الرئيسية.
            </p>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-[#8DC26F] flex items-center justify-center shrink-0">
            <ImageIcon className="w-9 h-9 text-white" />
          </div>
        </div>
      </div>

      {sections.map((section) => (
        <section key={section.key} className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
          <div className="bg-[#3A3D6C] border-r-4 border-[#8DC26F] px-6 py-5 text-white">
            <h2 className="!text-white text-xl md:text-2xl font-bold mb-1">{section.title}</h2>
            <p className="text-white/80">{section.description}</p>
          </div>

          <div className={`p-5 md:p-6 ${getSectionLayout(section.key)}`}>
            {images[section.key].map((image, index) => {
              const slotKey = `${section.key}-${index}`;
              const hasNewImage = Boolean(files[slotKey]);
              const isUploading = uploadingKey === slotKey;
              return (
                <article key={slotKey} className={`${getCardWidth(section.key)} rounded-2xl border border-slate-200 bg-slate-50 shadow-sm hover:shadow-md transition-shadow`}>
                  <div className={`relative overflow-hidden bg-slate-200 ${getPreviewStyle(section.key)}`}>
                    <img
                      src={previews[slotKey] || image}
                      alt={`${section.title} ${index + 1}`}
                      className={section.key === "partners"
                        ? `w-[90%] h-[90%] ${getImageStyle(section.key, index)}`
                        : `w-full h-full ${getImageStyle(section.key, index)}`}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = defaultHomeImages[section.key][index];
                      }}
                    />
                    <span className="absolute top-3 right-3 bg-[#3A3D6C]/90 text-white rounded-full px-3 py-1 text-sm font-bold">
                      الصورة {index + 1}
                    </span>
                    {hasNewImage && (
                      <span className="absolute bottom-3 left-3 bg-[#8DC26F] text-[#202342] rounded-full px-3 py-1 text-xs font-bold flex items-center gap-1">
                        <CheckCircle2 size={14} /> جاهزة للحفظ
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-3">
                    {section.key === "news" && (
                      <div className="space-y-3 pb-3 border-b border-slate-200">
                        <label className="block text-sm font-bold text-[#3A3D6C]">
                          عنوان الخبر
                          <textarea
                            value={content.news[index]?.title || ""}
                            onChange={(event) => updateTextField("news", index, "title", event.target.value)}
                            rows={2}
                            className="mt-1 w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-[#3A3D6C] focus:outline-none"
                          />
                        </label>
                        <label className="block text-sm font-bold text-[#3A3D6C]">
                          الوصف
                          <textarea
                            value={content.news[index]?.text || ""}
                            onChange={(event) => updateTextField("news", index, "text", event.target.value)}
                            rows={2}
                            className="mt-1 w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-[#3A3D6C] focus:outline-none"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => saveText("news", index)}
                          disabled={savingTextKey === slotKey}
                          className="w-full rounded-xl bg-[#8DC26F] px-4 py-2.5 font-bold text-[#202342] hover:bg-[#7DB25F] disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {savingTextKey === slotKey ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                          حفظ النص
                        </button>
                      </div>
                    )}

                    {section.key === "projects" && (
                      <div className="space-y-3 pb-3 border-b border-slate-200">
                        {[
                          ["title", "اسم المشروع"],
                          ["cost", "التكلفة"],
                          ["beneficiaries", "الفئة المستفيدة"],
                          ["card", "طريقة الصرف"],
                          ["period", "فترة الصرف"],
                        ].map(([field, label]) => (
                          <label key={field} className="block text-sm font-bold text-[#3A3D6C]">
                            {label}
                            <input
                              type="text"
                              value={content.projects[index]?.[field as keyof ProjectContent] || ""}
                              onChange={(event) => updateTextField("projects", index, field, event.target.value)}
                              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-[#3A3D6C] focus:outline-none"
                            />
                          </label>
                        ))}
                        <button
                          type="button"
                          onClick={() => saveText("projects", index)}
                          disabled={savingTextKey === slotKey}
                          className="w-full rounded-xl bg-[#8DC26F] px-4 py-2.5 font-bold text-[#202342] hover:bg-[#7DB25F] disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {savingTextKey === slotKey ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                          حفظ النص
                        </button>
                      </div>
                    )}

                    <input
                      id={`home-image-${slotKey}`}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={(event) => {
                        selectImage(section.key, index, event.target.files?.[0]);
                        event.currentTarget.value = "";
                      }}
                    />
                    <label
                      htmlFor={`home-image-${slotKey}`}
                      className="w-full cursor-pointer border-2 border-dashed border-[#3A3D6C]/35 hover:border-[#3A3D6C] text-[#3A3D6C] rounded-xl px-4 py-2.5 flex items-center justify-center gap-2 font-bold transition-colors bg-white"
                    >
                      <ImageIcon size={19} /> اختيار صورة جديدة
                    </label>
                    <button
                      type="button"
                      disabled={!hasNewImage || isUploading}
                      onClick={() => uploadImage(section.key, index)}
                      className="w-full rounded-xl px-4 py-2.5 bg-[#3A3D6C] hover:bg-[#2A2D5C] text-white font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      {isUploading ? (
                        <><Loader2 size={19} className="animate-spin" /> جاري الحفظ...</>
                      ) : (
                        <><UploadCloud size={19} /> حفظ الصورة</>
                      )}
                    </button>
                    <p className="text-xs text-slate-500 text-center">JPG أو PNG أو WEBP أو GIF — بحد أقصى 15MB</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};

export default HomeImagesManager;
