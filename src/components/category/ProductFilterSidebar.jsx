import React from "react";

const ratings = [
  { label: "Từ 4 sao", value: 4 },
  { label: "Từ 3 sao", value: 3 },
  { label: "Từ 2 sao", value: 2 },
];

const ProductFilterSidebar = ({ filters, onChange, brands = [] }) => {
  const handleBrandToggle = (brand) => {
    onChange((prev) => {
      const exists = prev.brands.includes(brand);
      return {
        ...prev,
        brands: exists
          ? prev.brands.filter((item) => item !== brand)
          : [...prev.brands, brand],
      };
    });
  };

  const handleRatingChange = (value) => {
    onChange((prev) => ({ ...prev, rating: value }));
  };

  return (
    <aside className="sticky top-28 hidden w-64 flex-shrink-0 flex-col gap-6 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm lg:flex">
      <div>
        <h3 className="text-base font-semibold text-slate-800">
          Khoảng giá
        </h3>
        <div className="mt-3 flex items-center gap-2">
          <input
            type="number"
            placeholder="Từ"
            value={filters.minPrice || ""}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                minPrice: Number(e.target.value),
              }))
            }
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <span className="text-slate-400">-</span>
          <input
            type="number"
            placeholder="Đến"
            value={filters.maxPrice || ""}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                maxPrice: Number(e.target.value),
              }))
            }
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <h3 className="text-base font-semibold text-slate-800">Thương hiệu</h3>
        <div className="mt-2 flex flex-col gap-2">
          {brands.map((brand) => (
            <label key={brand} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={filters.brands.includes(brand)}
                onChange={() => handleBrandToggle(brand)}
                className="rounded border-slate-300 text-tikiBlue focus:ring-tikiBlue"
              />
              {brand}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-base font-semibold text-slate-800">Đánh giá</h3>
        <div className="mt-2 flex flex-col gap-2 text-sm">
          {ratings.map((item) => (
            <label key={item.value} className="flex items-center gap-2">
              <input
                type="radio"
                name="rating"
                checked={filters.rating === item.value}
                onChange={() => handleRatingChange(item.value)}
              />
              {item.label}
            </label>
          ))}
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="rating"
              checked={filters.rating === 0}
              onChange={() => handleRatingChange(0)}
            />
            Bất kỳ
          </label>
        </div>
      </div>

      <div>
        <h3 className="text-base font-semibold text-slate-800">
          Khuyến mãi
        </h3>
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.discountOnly}
            onChange={() =>
              onChange((prev) => ({
                ...prev,
                discountOnly: !prev.discountOnly,
              }))
            }
          />
          Chỉ hiển thị sản phẩm đang giảm giá
        </label>
      </div>
    </aside>
  );
};

export default ProductFilterSidebar;
