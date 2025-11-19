import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import * as ProductService from "../../services/ProductService";
import Loading from "../LoadingComponent/Loading";
import ProductGrid from "../common/ProductGrid";
import { useCartActions } from "../../hooks/useCartActions";
import { useChatbot } from "../../context/ChatbotContext";
import { MinusOutlined, PlusOutlined, StarFilled } from "@ant-design/icons";
import * as message from "../Message/Message";
import { useNavigate } from "react-router-dom";

const colorOptions = ["Trắng", "Đen", "Xanh", "Tím"];
const memoryOptions = ["64GB", "128GB", "256GB"];

const mockReviews = [
  {
    id: 1,
    name: "Nguyễn Minh",
    rating: 5,
    content: "Máy chạy mượt, giao hàng siêu nhanh. Đóng gói cẩn thận.",
    time: "2 ngày trước",
  },
  {
    id: 2,
    name: "Trần Quân",
    rating: 4,
    content: "Pin ổn, màn hình đẹp. Giá tốt hơn so với cửa hàng offline.",
    time: "1 tuần trước",
  },
];

const ProductDetailsComponent = ({ idProduct }) => {
  const [selectedImage, setSelectedImage] = useState("");
  const [color, setColor] = useState(colorOptions[0]);
  const [memory, setMemory] = useState(memoryOptions[0]);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCartActions();
  const { openChatbot, setCurrentProductId } = useChatbot();
  const navigate = useNavigate();

  const fetchDetails = async ({ queryKey }) => {
    const [, id] = queryKey;
    if (!id) return null;
    const res = await ProductService.getDetailsProduct(id);
    return res.data;
  };

  const {
    data: productDetails,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["product-details", idProduct],
    queryFn: fetchDetails,
    enabled: !!idProduct,
  });

  const { data: similarResponse, isPending: isSimilarLoading } = useQuery({
    queryKey: ["similar-products", productDetails?.type],
    queryFn: () => ProductService.getProductType(productDetails?.type, 1, 10),
    enabled: !!productDetails?.type,
  });

  const galleryImages = useMemo(() => {
    if (!productDetails) return [];
    const baseImages = [productDetails.image].concat(
      productDetails.images || []
    );
    return baseImages.filter(Boolean);
  }, [productDetails]);

  useEffect(() => {
    if (galleryImages.length) {
      setSelectedImage(galleryImages[0]);
    }
  }, [galleryImages]);

  const handleAddToCart = () => {
    if (!productDetails) return;
    addToCart(productDetails, quantity);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    message.success("Chuyển sang trang giỏ hàng");
    navigate("/order");
  };

  const handleAskAI = () => {
    if (!productDetails?._id) return;
    setCurrentProductId(productDetails._id);
    openChatbot(productDetails._id);
  };

  const handleQuantityChange = (type) => {
    setQuantity((prev) => {
      if (type === "increase") {
        return Math.min(prev + 1, productDetails?.countInStock || prev + 1);
      }
      return Math.max(1, prev - 1);
    });
  };

  if (isError) {
    return (
      <div className="rounded-3xl bg-red-50 p-8 text-center text-red-500">
        Không tìm thấy sản phẩm.
      </div>
    );
  }

  return (
    <Loading isPending={isPending || !productDetails}>
      <div className="space-y-6">
        <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <div className="rounded-3xl bg-slate-50 p-6">
              {selectedImage && (
                <img
                  src={selectedImage}
                  alt={productDetails?.name}
                  className="mx-auto h-80 object-contain"
                />
              )}
            </div>
            <div className="mt-4 flex gap-3 overflow-x-auto">
              {galleryImages.map((image) => (
                <button
                  key={image}
                  className={`h-20 w-20 flex-shrink-0 rounded-2xl border ${
                    selectedImage === image
                      ? "border-tikiBlue"
                      : "border-slate-100"
                  }`}
                  onClick={() => setSelectedImage(image)}
                >
                  <img
                    src={image}
                    alt="thumb"
                    className="h-full w-full rounded-2xl object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm">
            <div>
              <p className="text-xs uppercase text-tikiBlue">Chính hãng</p>
              <h1 className="text-2xl font-semibold text-slate-900">
                {productDetails?.name}
              </h1>
              <div className="mt-2 flex items-center gap-3 text-sm text-slate-500">
                <span className="flex items-center gap-1">
                  <StarFilled className="text-amber-400" />
                  {productDetails?.rating || "4.8"}
                </span>
                <span>• Đã bán {productDetails?.selled || "1k+"}</span>
                <span>• Còn {productDetails?.countInStock || 0} sản phẩm</span>
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Giá tốt nhất</p>
              <div className="flex flex-wrap items-end gap-3">
                <span className="text-3xl font-bold text-tikiOrange">
                  {new Intl.NumberFormat("vi-VN", {
                    style: "currency",
                    currency: "VND",
                    maximumFractionDigits: 0,
                  }).format(productDetails?.price || 0)}
                </span>
                {!!productDetails?.discount && (
                  <span className="rounded-full bg-tikiOrange/10 px-3 py-1 text-sm font-semibold text-tikiOrange">
                    -{productDetails.discount}%
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-800">
                Chọn màu sắc
              </p>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((option) => (
                  <button
                    key={option}
                    className={`rounded-full border px-4 py-2 text-sm ${
                      color === option
                        ? "border-tikiBlue bg-tikiBlue/5 text-tikiBlue"
                        : "border-slate-200 text-slate-600"
                    }`}
                    onClick={() => setColor(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-800">
                Dung lượng
              </p>
              <div className="flex flex-wrap gap-2">
                {memoryOptions.map((option) => (
                  <button
                    key={option}
                    className={`rounded-full border px-4 py-2 text-sm ${
                      memory === option
                        ? "border-tikiBlue bg-tikiBlue/5 text-tikiBlue"
                        : "border-slate-200 text-slate-600"
                    }`}
                    onClick={() => setMemory(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-800">Số lượng</p>
              <div className="mt-2 flex items-center gap-3">
                <button
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200"
                  onClick={() => handleQuantityChange("decrease")}
                >
                  <MinusOutlined />
                </button>
                <span className="w-12 text-center text-lg font-semibold">
                  {quantity}
                </span>
                <button
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200"
                  onClick={() => handleQuantityChange("increase")}
                >
                  <PlusOutlined />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                className="flex-1 rounded-full bg-tikiOrange py-3 text-center text-base font-semibold text-white shadow-lg"
                onClick={handleBuyNow}
              >
                Mua ngay
              </button>
              <button
                className="flex-1 rounded-full border border-tikiBlue py-3 text-center text-base font-semibold text-tikiBlue"
                onClick={handleAddToCart}
              >
                Thêm vào giỏ
              </button>
            </div>
            <button
              className="w-full rounded-2xl border border-slate-200 py-3 text-sm font-semibold text-slate-700"
              onClick={handleAskAI}
            >
              Hỏi AI về sản phẩm này
            </button>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800">
            Đánh giá sản phẩm
          </h3>
          <div className="mt-4 grid gap-6 lg:grid-cols-[220px_1fr]">
            <div className="rounded-2xl bg-slate-50 p-5 text-center">
              <p className="text-sm text-slate-500">Đánh giá trung bình</p>
              <p className="text-4xl font-bold text-tikiBlue">
                {productDetails?.rating || "4.8"}
              </p>
              <p className="text-xs text-slate-400">
                ({mockReviews.length} nhận xét)
              </p>
            </div>
            <div className="space-y-4">
              {mockReviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-2xl border border-slate-100 p-4"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-800">
                      {review.name}
                    </span>
                    <span className="text-slate-400">{review.time}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-amber-400">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <StarFilled key={idx} />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {review.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-800">
              Sản phẩm tương tự
            </h3>
            <button className="text-sm font-semibold text-tikiBlue">
              Xem thêm
            </button>
          </div>
          <ProductGrid
            products={similarResponse?.data || []}
            isLoading={isSimilarLoading}
          />
        </section>
      </div>
    </Loading>
  );
};

export default ProductDetailsComponent;
