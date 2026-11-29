import styles from "./NewsSection.module.css";
import { defaultHomeImages, useHomeImages, useHomeTextContent } from "../HomeImagesContext";

const NewsSection = () => {
  const { news } = useHomeImages();
  const { news: newsContent } = useHomeTextContent();
  return (
  <section className={styles.newsSection}>
    <div className={styles.container}>
      {/* <h2 className={styles.sectionTitle + ' ' + styles.centerTitle}>احدث الاخبار </h2> */}
      <h2 className="my-section-title !text-3xl md:!text-4xl !mb-12 text-center mx-auto !flex !justify-center !items-center !w-fit"> أحدث الأخبار </h2>
      <div className={styles.cards} style={{direction:"rtl"}}>
        {news.map((img, i) => ({ img, ...newsContent[i] })).map(({ img, title, text }, i) => (
          <div className={styles.card} key={i}>
            <span className={styles.badge}>{i == 1  ? "جديدنا" : "جديدنا"}</span>
            <img
              style={{objectFit: i == 0 ? "fill" : "unset"}}
              className={styles.cardImg}
              src={img}
              alt={`خبر ${i + 1}`}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = defaultHomeImages.news[i];
              }}
            />
            <div className={styles.cardContent}>
              <h2 className={styles.cardTitle + ' ' + styles.centerCardTitle}>{title}</h2>
   
              <p className={styles.cardText + ' ' + styles.centerCardText}>{text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
  );
};

export default NewsSection;
