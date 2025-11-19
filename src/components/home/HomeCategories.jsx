import React, { useMemo } from "react";
import camera from "../../assets/images/Camera1.jpg";
import laptop from "../../assets/images/laptop1.jpg";
import phone from "../../assets/images/Iphone15.jpg";
import drink from "../../assets/images/drink.jpg";
import noodle from "../../assets/images/Noodle.jpg";
import skincare from "../../assets/images/KemChongNang.jpg";

const FALLBACK_IMAGES = [camera, laptop, phone, drink, noodle, skincare];

const HomeCategories = ({ categories = [] }) => {
  const items = useMemo(() => {
    if (!categories.length) {
      return FALLBACK_IMAGES.map((image, index) => ({
        name: `Danh mục ${index + 1}`,
        image,
      }));
    }
    return categories.map((name, index) => ({
      name,
      image: FALLBACK_IMAGES[index % FALLBACK_IMAGES.length],
    }));
  }, [categories]);

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">Danh mục nổi bật</h2>
        <span className="text-sm text-tikiBlue">Xem tất cả</span>
      </div>
      <div className="grid grid-cols-4 gap-4 sm:grid-cols-6 lg:grid-cols-8">
        {items.map((item) => (
          <div
            key={item.name}
            className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 p-3 text-center text-sm text-slate-700 transition hover:border-tikiBlue hover:text-tikiBlue"
          >
            <div className="h-16 w-16 rounded-full bg-slate-50 p-2">
              <img
                src={item.image}
                alt={item.name}
                className="h-full w-full rounded-full object-cover"
              />
            </div>
            <span className="line-clamp-2 text-xs">{item.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HomeCategories;
