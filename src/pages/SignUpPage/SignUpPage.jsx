import React, { useEffect, useState } from "react";
import { EyeFilled, EyeInvisibleFilled } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import * as UserService from "../../services/UserService";
import { useMutationHooks } from "../../hooks/useMutationHook";
import Loading from "../../components/LoadingComponent/Loading";
import * as message from "../../components/Message/Message";
import heroImage from "../../assets/images/logo-login.png";

const SignUpPage = () => {
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [isShowConfirmPassword, setIsShowConfirmPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const navigate = useNavigate();

  const mutation = useMutationHooks((data) => UserService.signupUser(data));
  const { data, isPending, isSuccess, isError } = mutation;

  useEffect(() => {
    if (isSuccess) {
      message.success("Tạo tài khoản thành công!");
      handleNavigateSignIn();
    } else if (isError) {
      message.error("Đăng ký thất bại, thử lại nhé!");
    }
  }, [isSuccess, isError]);

  const handleNavigateSignIn = () => {
    navigate("/sign-in");
  };

  const handleSignUp = () => {
    mutation.mutate({ email, password, confirmPassword });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center">
      <div className="max-w-screen-xl mx-auto w-full px-4 py-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-8 shadow-2xl">
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">
                  Tạo tài khoản
                </h2>
                <p className="text-sm text-slate-500">
                  Chỉ vài bước đơn giản để tham gia cộng đồng mua sắm Tiki.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@email.com"
                    className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 focus:border-tikiBlue focus:outline-none focus:ring-1 focus:ring-tikiBlue"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Mật khẩu
                  </label>
                  <div className="relative mt-1">
                    <input
                      type={isShowPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-2xl border border-slate-200 px-4 py-3 pr-10 text-sm text-slate-700 focus:border-tikiBlue focus:outline-none focus:ring-1 focus:ring-tikiBlue"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                      onClick={() => setIsShowPassword((prev) => !prev)}
                    >
                      {isShowPassword ? <EyeFilled /> : <EyeInvisibleFilled />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative mt-1">
                    <input
                      type={isShowConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-2xl border border-slate-200 px-4 py-3 pr-10 text-sm text-slate-700 focus:border-tikiBlue focus:outline-none focus:ring-1 focus:ring-tikiBlue"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                      onClick={() =>
                        setIsShowConfirmPassword((prev) => !prev)
                      }
                    >
                      {isShowConfirmPassword ? (
                        <EyeFilled />
                      ) : (
                        <EyeInvisibleFilled />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {data?.status === "ERR" && (
                <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-500">
                  {data?.message}
                </p>
              )}

              <Loading isPending={isPending}>
                <button
                  disabled={
                    !email.length || !password.length || !confirmPassword.length
                  }
                  onClick={handleSignUp}
                  className="w-full rounded-2xl bg-tikiOrange py-3 text-center text-sm font-semibold text-white shadow-lg transition hover:bg-[#ff2f45] disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  Đăng ký
                </button>
              </Loading>

              <div className="text-sm text-slate-500">
                Đã có tài khoản?{" "}
                <button
                  className="font-semibold text-tikiBlue"
                  onClick={handleNavigateSignIn}
                >
                  Đăng nhập ngay
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white/10 p-8 text-white shadow-2xl backdrop-blur">
            <p className="text-sm uppercase tracking-[0.2em] text-tikiBlue">
              New member perks
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-snug">
              Săn voucher, nhận ưu đãi độc quyền dành riêng cho bạn
            </h1>
            <p className="mt-4 text-sm text-slate-200">
              Tiki tặng bạn freeship 2h, voucher giảm giá và hàng loạt quà tặng
              hấp dẫn khi đăng ký mới.
            </p>
            <div className="mt-10 space-y-3 rounded-2xl bg-white/10 p-4 text-sm text-slate-100">
              <p>• Giảm 50K cho đơn hàng đầu tiên</p>
              <p>• Miễn phí vận chuyển tối đa 30K</p>
              <p>• Ưu đãi sinh nhật & lễ hội quanh năm</p>
            </div>
            <img
              src={heroImage}
              alt="tiki hero"
              className="mt-10 h-40 w-40 rounded-2xl bg-white/10 p-6 shadow-inner"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
