import React from "react";
import ProductCard from "./ProductCard";

const SkeletonCard = () => (
  <div className="animate-pulse rounded-2xl bg-white p-3 shadow-sm">
    <div className="h-44 rounded-2xl bg-slate-100" />
    <div className="mt-4 space-y-2">
      <div className="h-4 rounded bg-slate-100" />
      <div className="h-4 w-1/2 rounded bg-slate-100" />
      <div className="h-4 w-1/3 rounded bg-slate-100" />
    </div>
  </div>
);

const ProductGrid = ({ products = [], isLoading, emptyMessage }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, idx) => (
          <SkeletonCard key={idx} />
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="rounded-3xl bg-white p-10 text-center text-slate-500 shadow-sm">
        {emptyMessage || "Không có sản phẩm nào"}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
