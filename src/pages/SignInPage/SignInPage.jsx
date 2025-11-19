import React, { useEffect, useState } from "react";
import { EyeFilled, EyeInvisibleFilled } from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";
import * as UserService from "../../services/UserService";
import { useMutationHooks } from "../../hooks/useMutationHook";
import Loading from "../../components/LoadingComponent/Loading";
import { jwtDecode } from "jwt-decode";
import { useDispatch } from "react-redux";
import { updateUser } from "../../redux/slices/userSlide";
import heroImage from "../../assets/images/logo-login.png";

const SignInPage = () => {
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const location = useLocation();
  const dispatch = useDispatch();

  const mutation = useMutationHooks((data) => UserService.loginUser(data));
  const { data, isPending, isSuccess } = mutation;

  const navigate = useNavigate();

  useEffect(() => {
    if (isSuccess) {
      const authPayload = data?.data || data;
      const accessToken = authPayload?.access_token;
      const refreshToken = authPayload?.refresh_token;
      const profile = authPayload?.user;

      if (location?.state) {
        navigate(location?.state);
      } else {
        navigate("/");
      }

      if (accessToken) {
        localStorage.setItem("access_token", JSON.stringify(accessToken));
      }

      if (profile) {
        dispatch(
          updateUser({
            ...profile,
            access_token: accessToken,
            refreshToken,
          })
        );
      } else if (accessToken) {
        const decoded = jwtDecode(accessToken);
        if (decoded?.id) {
          handleGetDetailsUser(decoded.id, accessToken);
        }
      }
    }
  }, [isSuccess, data, dispatch, navigate, location]);

  const handleGetDetailsUser = async (id, token) => {
    const res = await UserService.getDetailsUser(id, token);
    dispatch(updateUser({ ...res?.data, access_token: token }));
  };

  const handleNavigateSignUp = () => {
    navigate("/sign-up");
  };

  const handleSignIn = () => {
    mutation.mutate({ email, password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center">
      <div className="max-w-screen-xl mx-auto w-full px-4 py-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-3xl bg-white/10 p-8 text-white shadow-2xl backdrop-blur">
            <p className="text-sm uppercase tracking-[0.2em] text-tikiBlue">
              Welcome back
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-snug">
              Đăng nhập để săn deal siêu tốc cùng Tiki
            </h1>
            <p className="mt-4 text-sm text-slate-200">
              Ưu đãi độc quyền, freeship 2h và trợ lý AI sẵn sàng hỗ trợ bạn
              24/7.
            </p>
            <div className="mt-10 flex flex-wrap gap-3 text-sm text-slate-200">
              <span className="rounded-full border border-white/20 px-4 py-1">
                Freeship+
              </span>
              <span className="rounded-full border border-white/20 px-4 py-1">
                Hoàn tiền 111%
              </span>
              <span className="rounded-full border border-white/20 px-4 py-1">
                Giao nhanh 2h
              </span>
            </div>
            <img
              src={heroImage}
              alt="tiki hero"
              className="mt-10 h-40 w-40 rounded-2xl bg-white/10 p-6 shadow-inner"
            />
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-2xl">
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">
                  Đăng nhập
                </h2>
                <p className="text-sm text-slate-500">
                  Nhập email và mật khẩu để tiếp tục mua sắm.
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
              </div>

              {data?.status === "ERR" && (
                <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-500">
                  {data?.message}
                </p>
              )}

              <Loading isPending={isPending}>
                <button
                  disabled={!email.length || !password.length}
                  onClick={handleSignIn}
                  className="w-full rounded-2xl bg-tikiBlue py-3 text-center text-sm font-semibold text-white shadow-lg transition hover:bg-tikiBlueDark disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  Đăng nhập
                </button>
              </Loading>

              <div className="text-sm text-slate-500">
                Chưa có tài khoản?{" "}
                <button
                  className="font-semibold text-tikiBlue"
                  onClick={handleNavigateSignUp}
                >
                  Đăng ký ngay
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignInPage;
