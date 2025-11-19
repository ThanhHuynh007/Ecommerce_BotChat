import React from "react";

const SkeletonCard = () => (
  <div className="rounded-lg border border-slate-100 bg-white p-3 shadow-sm">
    <div className="aspect-square w-full animate-pulse rounded-md bg-slate-100" />
    <div className="mt-3 space-y-2">
      <div className="h-4 w-1/2 rounded bg-slate-100" />
      <div className="h-3 w-3/4 rounded bg-slate-100" />
      <div className="h-3 w-2/3 rounded bg-slate-100" />
    </div>
  </div>
);

const HomeSuggestion = ({ products = [], isLoading }) => {
  const isEmpty = !products?.length && !isLoading;

  return (
    <section className="max-w-screen-xl mx-auto space-y-4 rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      {/* -- Section Header --------------------------------------------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-tikiBlue">
            Gợi ý hôm nay
          </p>
          <h2 className="text-2xl font-semibold text-slate-900">
            Deal xịn dành riêng cho bạn
          </h2>
          <p className="text-sm text-slate-500">
            Dựa trên thói quen mua sắm và xu hướng nổi bật trên Tiki.
          </p>
        </div>
        <button className="rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-slate-600 transition hover:border-tikiBlue hover:text-tikiBlue">
          Xem thêm
        </button>
      </div>

      {/* -- Product Grid ----------------------------------------------------- */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {isLoading &&
          Array.from({ length: 10 }).map((_, index) => (
            <SkeletonCard key={`suggestion-skeleton-${index}`} />
          ))}

        {!isLoading &&
          products?.map((product) => (
            <div
              key={product?._id}
              className="flex cursor-pointer flex-col rounded-lg border border-slate-100 bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:border-tikiBlue/40 hover:shadow-md"
            >
              <div className="aspect-square w-full overflow-hidden rounded-md bg-slate-50">
                <img
                  src={product?.image}
                  alt={product?.name}
                  className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="mt-3 flex flex-1 flex-col">
                <h3 className="line-clamp-2 text-sm font-semibold text-slate-800">
                  {product?.name}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  {product?.type || "Sản phẩm Tiki"}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-lg font-bold text-tikiOrange">
                    {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                      maximumFractionDigits: 0,
                    }).format(product?.price || 0)}
                  </span>
                  {!!product?.discount && (
                    <span className="rounded-full bg-tikiOrange/10 px-2 py-1 text-xs font-semibold text-tikiOrange">
                      -{product.discount}%
                    </span>
                  )}
                </div>
                <div className="mt-auto flex items-center justify-between pt-3 text-xs text-slate-500">
                  <span>Giao nhanh 2h</span>
                  <span>Đã bán {product?.selled || "1k+"}</span>
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* -- Empty State ------------------------------------------------------ */}
      {isEmpty && (
        <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
          Chưa có gợi ý phù hợp. Hãy thử tìm kiếm sản phẩm khác nhé!
        </div>
      )}
    </section>
  );
};

export default HomeSuggestion;
