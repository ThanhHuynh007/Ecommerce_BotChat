import React from "react";
import Slider from "react-slick";

const settings = {
  dots: true,
  autoplay: true,
  autoplaySpeed: 4000,
  infinite: true,
  arrows: false,
  slidesToShow: 1,
  slidesToScroll: 1,
  dotsClass: "slick-dots !bottom-4",
};

const HomeBanner = ({ banners = [] }) => {
  if (!banners.length) {
    return (
      <div className="h-52 w-full animate-pulse rounded-3xl bg-gradient-to-r from-slate-100 to-slate-200" />
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl shadow-tiki">
      <Slider {...settings}>
        {banners.map((banner, index) => (
          <div key={`${banner}-${index}`}>
            <img
              src={banner}
              alt={`Banner ${index + 1}`}
              className="h-52 w-full object-cover sm:h-64 lg:h-72"
            />
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default HomeBanner;
