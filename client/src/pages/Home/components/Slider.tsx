import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { defaultHomeImages, useHomeImages } from '../HomeImagesContext';

const Slider = () => {
  const { slider } = useHomeImages();
  return (
    <Swiper
      modules={[Pagination, Autoplay]}
      spaceBetween={0}
      slidesPerView={1}
      pagination={{ clickable: true }}
      autoplay={{
        delay: 3000,
        disableOnInteraction: false,
      }}
      loop={true}
    >
      {slider.map((image, index) => (
        <SwiperSlide key={`${image}-${index}`}>
          <img
            className="!object-fill"
            src={image}
            alt={`صورة السلايدر ${index + 1}`}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = defaultHomeImages.slider[index];
            }}
          />
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default Slider;
