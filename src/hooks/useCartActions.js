import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { addOrderProduct } from "../redux/slices/orderSlide";
import * as message from "../components/Message/Message";

export const useCartActions = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.user);

  const addToCart = useCallback(
    (product, quantity = 1) => {
      if (!product?._id) return;

      if (!user?.id) {
        navigate("/sign-in", { state: location?.pathname });
        return;
      }

      dispatch(
        addOrderProduct({
          orderItem: {
            name: product.name,
            amount: quantity,
            image: product.image,
            price: product.price,
            product: product._id,
            discount: product.discount,
            countInstock: product.countInStock,
          },
        })
      );
      message.success("Đã thêm vào giỏ hàng");
    },
    [dispatch, navigate, location, user]
  );

  return { addToCart };
};
