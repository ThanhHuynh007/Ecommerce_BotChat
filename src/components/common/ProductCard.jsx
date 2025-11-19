import { StarFilled } from "@ant-design/icons";
import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCartActions } from "../../hooks/useCartActions";

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCartActions();

  const originPrice = useMemo(() => {
    if (!product?.discount) return null;
    const discount = Number(product.discount);
    const price = Number(product.price);
    if (!discount || !price) return null;
    const computed = price / (1 - discount / 100);
    return Number.isFinite(computed) ? Math.round(computed) : null;
  }, [product]);

  const handleAddToCart = (event) => {
    event.stopPropagation();
    addToCart(product, 1);
  };

  if (!product) return null;

  return (
    <div
      className="group flex h-full cursor-pointer flex-col rounded-2xl border border-transparent bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:border-tikiBlue/40 hover:shadow-lg"
      onClick={() => navigate(`/product-details/${product._id}`)}
    >
      <div className="relative overflow-hidden rounded-2xl bg-slate-50">
        <img
          src={product.image}
          alt={product.name}
          className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {!!product.discount && (
          <span className="absolute left-3 top-3 rounded-full bg-tikiOrange px-2 py-1 text-xs font-semibold text-white">
            Giảm {product.discount}%
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-800">
          {product.name}
        </h3>
        <p className="mt-1 text-xs text-slate-500">{product.type}</p>
        <div className="mt-2 flex items-end gap-2">
          <span className="text-lg font-bold text-tikiOrange">
            {new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
              maximumFractionDigits: 0,
            }).format(product.price || 0)}
          </span>
          {originPrice && (
            <span className="text-xs text-slate-400 line-through">
              {new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
                maximumFractionDigits: 0,
              }).format(originPrice)}
            </span>
          )}
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
          <StarFilled className="text-amber-400" />
          <span>{product.rating || "4.8"}</span>
          <span>• Đã bán {product.selled || "1k+"}</span>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] text-slate-500">
            Giao siêu tốc 2h
          </span>
          <button
            onClick={handleAddToCart}
            className="rounded-full bg-tikiBlue px-3 py-1 text-xs font-semibold text-white shadow hover:bg-tikiBlueDark"
          >
            + Giỏ
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
