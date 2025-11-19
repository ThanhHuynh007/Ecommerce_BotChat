import React, { useEffect, useMemo, useState } from "react";

const FlashSaleProduct = ({ product }) => {
  const percentSold = useMemo(() => {
    if (!product?.countInStock) return 50;
    const sold = product?.selled || 0;
    const total = product.countInStock + sold;
    return Math.min(100, Math.round((sold / total) * 100));
  }, [product]);

  return (
    <div className="min-w-[160px] rounded-2xl border border-slate-100 bg-white p-3 text-center text-sm shadow-sm">
      <div className="relative mb-2">
        <img
          src={product.image}
          alt={product.name}
          className="h-28 w-full rounded-2xl object-cover"
        />
        {!!product.discount && (
          <span className="absolute right-2 top-2 rounded-full bg-tikiOrange px-2 py-0.5 text-[11px] text-white">
            -{product.discount}%
          </span>
        )}
      </div>
      <p className="line-clamp-2 text-xs font-semibold">{product.name}</p>
      <div className="mt-2 text-base font-bold text-tikiOrange">
        {new Intl.NumberFormat("vi-VN", {
          style: "currency",
          currency: "VND",
          maximumFractionDigits: 0,
        }).format(product.price || 0)}
      </div>
      <div className="mt-2 rounded-full bg-slate-100 p-1 text-[10px] text-slate-500">
        Đã bán {product.selled || "1k+"}
      </div>
      <div className="mt-2 h-2 rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-tikiOrange to-tikiBlue"
          style={{ width: `${percentSold}%` }}
        />
      </div>
      <p className="mt-1 text-[11px] text-slate-400">
        {percentSold}% đã bán
      </p>
    </div>
  );
};

const HomeFlashSale = ({ products = [], isLoading }) => {
  const [timeLeft, setTimeLeft] = useState({
    hours: "06",
    minutes: "00",
    seconds: "00",
  });

  useEffect(() => {
    const target = Date.now() + 6 * 60 * 60 * 1000;
    const timer = setInterval(() => {
      const diff = Math.max(0, target - Date.now());
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({
        hours: String(hours).padStart(2, "0"),
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0"),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-lg font-semibold text-slate-800">Flash sale</p>
          <p className="text-xs uppercase tracking-widest text-tikiOrange">
            Kết thúc sau {timeLeft.hours}:{timeLeft.minutes}:{timeLeft.seconds}
          </p>
        </div>
        <button className="text-sm font-semibold text-tikiBlue">
          Xem tất cả
        </button>
      </div>
      {isLoading ? (
        <div className="flex gap-3 overflow-x-auto">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-48 min-w-[160px] animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {products.map((product) => (
            <FlashSaleProduct key={product._id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};

export default HomeFlashSale;
