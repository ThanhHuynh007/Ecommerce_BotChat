import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import * as ProductService from "../../services/ProductService";
import HomeBanner from "../../components/home/HomeBanner";
import HomeCategories from "../../components/home/HomeCategories";
import HomeFlashSale from "../../components/home/HomeFlashSale";
import HomeSuggestion from "../../components/home/HomeSuggestion";
import ProductGrid from "../../components/common/ProductGrid";
import slide1 from "../../assets/images/slide11.jpg";
import slide2 from "../../assets/images/slide22.jpg";
import slide3 from "../../assets/images/slide33.jpg";

const HomePage = () => {
  const {
    data: productsResponse,
    isPending: isProductsLoading,
    isError,
  } = useQuery({
    queryKey: ["home-products"],
    queryFn: () => ProductService.getAllProduct("", 40),
  });

  const { data: categoriesResponse } = useQuery({
    queryKey: ["category-types"],
    queryFn: ProductService.getAllTypeProduct,
  });

  const productList = Array.isArray(productsResponse?.data)
    ? productsResponse.data
    : Array.isArray(productsResponse?.data?.data)
    ? productsResponse.data.data
    : [];
  const flashSaleProducts = productList
    .filter((product) => product.discount)
    .slice(0, 10);
  const suggestionProducts = productList.slice(0, 15);
  const curatedCollections = useMemo(
    () => [
      {
        title: "Xu hướng công nghệ",
        description: "Điện thoại, laptop, phụ kiện hot nhất tuần",
        products: productList.slice(0, 10),
      },
      {
        title: "Chăm sóc nhà cửa",
        description: "Gia dụng thông minh, giá tốt mỗi ngày",
        products: productList.slice(10, 20),
      },
    ],
    [productList]
  );

  const trendingKeywords = [
    "iPhone 15 Pro",
    "Săn sale 12.12",
    "Balo thời trang",
    "Sữa rửa mặt",
    "Tã bỉm",
    "Đồ gia dụng",
  ];

  const serviceHighlights = [
    {
      title: "Giao 2h",
      desc: "Nhanh như mua siêu thị",
      color: "from-[#9ce0ff] to-[#58b7ff]",
    },
    {
      title: "Freeship+",
      desc: "Giảm tối đa 30K phí ship",
      color: "from-[#fbdde2] to-[#ffacb6]",
    },
    {
      title: "TikiNOW",
      desc: "Nay đặt mai nhận",
      color: "from-[#fdf3cb] to-[#ffd36c]",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="grid gap-4 lg:grid-cols-[1fr_2fr_0.9fr]">
        <div className="rounded-3xl bg-gradient-to-br from-tikiBlue to-tikiBlueDark p-6 text-white shadow-lg">
          <p className="text-sm uppercase tracking-[0.2em] text-white/70">
            Tiki ưu đãi
          </p>
          <h2 className="mt-2 text-3xl font-semibold">
            Mua sắm siêu tốc, deal xịn mỗi ngày
          </h2>
          <p className="mt-3 text-sm text-white/80">
            Đơn đầu tiên giảm 50K, miễn phí vận chuyển và hoàn tiền 111% nếu
            phát hiện hàng giả.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-xs">
            {trendingKeywords.slice(0, 3).map((keyword) => (
              <span
                key={keyword}
                className="rounded-full bg-white/10 px-3 py-1 text-white/90"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>
        <HomeBanner banners={[slide1, slide2, slide3]} />
        <div className="flex flex-col gap-4">
          {serviceHighlights.map((card) => (
            <div
              key={card.title}
              className={`rounded-3xl bg-gradient-to-br ${card.color} p-4 text-slate-900 shadow`}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-600">
                Tiki Care
              </p>
              <p className="text-lg font-semibold">{card.title}</p>
              <p className="text-sm text-slate-700">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-slate-800">
            Từ khóa nổi bật
          </h3>
          <button className="text-sm font-semibold text-tikiBlue">
            Xem tất cả
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          {trendingKeywords.map((keyword) => (
            <span
              key={keyword}
              className="rounded-full border border-slate-200 px-4 py-1 text-sm font-medium text-slate-600 transition hover:border-tikiBlue hover:text-tikiBlue"
            >
              #{keyword}
            </span>
          ))}
        </div>
      </section>

      <HomeCategories categories={categoriesResponse?.data || []} />
      <HomeFlashSale
        products={flashSaleProducts}
        isLoading={isProductsLoading}
      />
      <HomeSuggestion
        products={suggestionProducts}
        isLoading={isProductsLoading}
      />
      {curatedCollections.map((collection) => (
        <section
          key={collection.title}
          className="space-y-4 rounded-3xl bg-white p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">
                {collection.title}
              </h3>
              <p className="text-sm text-slate-500">
                {collection.description}
              </p>
            </div>
            <button className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-tikiBlue hover:text-tikiBlue">
              Khám phá
            </button>
          </div>
          <ProductGrid
            products={collection.products}
            isLoading={isProductsLoading}
          />
        </section>
      ))}

      {isError && (
        <div className="rounded-3xl bg-red-50 p-6 text-center text-red-500">
          Không thể tải dữ liệu sản phẩm. Vui lòng thử lại sau.
        </div>
      )}
    </div>
  );
};

export default HomePage;
