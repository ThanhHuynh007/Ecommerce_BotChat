import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import * as ProductService from "../../services/ProductService";
import ProductFilterSidebar from "../../components/category/ProductFilterSidebar";
import ProductGrid from "../../components/common/ProductGrid";

const SORT_OPTIONS = [
  { value: "popular", label: "Phổ biến" },
  { value: "priceAsc", label: "Giá thấp đến cao" },
  { value: "priceDesc", label: "Giá cao đến thấp" },
  { value: "bestSeller", label: "Bán chạy" },
  { value: "newest", label: "Mới nhất" },
];

const ProductPage = () => {
  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: 0,
    brands: [],
    rating: 0,
    discountOnly: false,
    sort: "popular",
  });
  const [searchParams] = useSearchParams();
  const searchKeyword = searchParams.get("search") || "";

  const { data: productsResponse, isPending } = useQuery({
    queryKey: ["product-listing", searchKeyword],
    queryFn: () => ProductService.getAllProduct(searchKeyword, 100),
  });

  const products = productsResponse?.data || [];

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        if (filters.minPrice && product.price < filters.minPrice) {
          return false;
        }
        if (filters.maxPrice && product.price > filters.maxPrice) {
          return false;
        }
        if (
          filters.brands.length &&
          !filters.brands.includes(product.type || "")
        ) {
          return false;
        }
        if (
          filters.rating &&
          Number(product.rating || 0) < Number(filters.rating)
        ) {
          return false;
        }
        if (filters.discountOnly && !product.discount) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (filters.sort) {
          case "priceAsc":
            return a.price - b.price;
          case "priceDesc":
            return b.price - a.price;
          case "bestSeller":
            return (b.selled || 0) - (a.selled || 0);
          case "newest":
            return (
              new Date(b.createdAt || 0).getTime() -
              new Date(a.createdAt || 0).getTime()
            );
          default:
            return 0;
        }
      });
  }, [products, filters]);

  const brands = useMemo(() => {
    const values = new Set();
    products.forEach((product) => {
      if (product.type) values.add(product.type);
    });
    return Array.from(values);
  }, [products]);

  return (
    <div className="flex flex-col gap-4 lg:flex-row">
      <ProductFilterSidebar
        filters={filters}
        onChange={setFilters}
        brands={brands}
      />
      <div className="flex-1 space-y-4 rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-sm">
          <div>
            <p className="text-sm text-slate-500">
              Tìm thấy {filteredProducts.length} sản phẩm
            </p>
            {searchKeyword && (
              <p className="text-base font-semibold text-slate-800">
                Từ khóa: "{searchKeyword}"
              </p>
            )}
          </div>
          <select
            value={filters.sort}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, sort: e.target.value }))
            }
            className="rounded-full border border-slate-200 px-4 py-2 text-sm"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <ProductGrid
          products={filteredProducts}
          isLoading={isPending}
          emptyMessage="Không tìm thấy sản phẩm phù hợp."
        />
      </div>
    </div>
  );
};

export default ProductPage;
