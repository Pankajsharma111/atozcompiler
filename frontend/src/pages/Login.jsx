import React, { useState } from "react";
import logo from "../images/logos/logo.png";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { api_base_url } from "../help";

const Login = () => {
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [searchParams] = useSearchParams();
  const forkToken = searchParams.get("fork");

  const navigate = useNavigate();

  const submitForm = (e) => {
    e.preventDefault();
    fetch(api_base_url + "/login", {
      mode: "cors",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        pwd,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("isLoggedIn", true);

          const forkToken = localStorage.getItem("forkToken");

          if (forkToken) {
            localStorage.removeItem("forkToken");
            window.location.href = `/share/${forkToken}`;
          } else {
            window.location.href = "/";
          }
        }
      });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center
                 bg-gradient-to-br from-[#020617] via-[#0b1220] to-[#020617]"
    >
      <form
        onSubmit={submitForm}
        className="w-[380px] bg-[#0f172a]/90 backdrop-blur
                   p-8 rounded-2xl
                   shadow-[0_30px_80px_rgba(0,0,0,0.6)]
                   border border-slate-800"
      >
        {/* Logo */}
        <div className="flex justify-center mb-4">
          <img src={logo} alt="KodeBase" className="w-[190px] drop-shadow-md" />
        </div>

        {/* Heading */}
        <h2 className="text-2xl font-semibold text-center mb-1 text-gray-100">
          Welcome back
        </h2>
        <p className="text-gray-400 text-sm text-center mb-6">
          Log in to continue coding
        </p>

        {/* Email */}
        <div className="mb-4">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl
                       bg-[#020617] border border-slate-700
                       text-gray-100 placeholder-gray-500
                       focus:outline-none focus:ring-2
                       focus:ring-indigo-500 transition"
          />
        </div>

        {/* Password */}
        <div className="mb-5">
          <input
            type="password"
            placeholder="Password"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl
                       bg-[#020617] border border-slate-700
                       text-gray-100 placeholder-gray-500
                       focus:outline-none focus:ring-2
                       focus:ring-indigo-500 transition"
          />
        </div>

        {/* Button */}
        <button
          type="submit"
          className="w-full py-3 rounded-xl
             bg-indigo-500 text-white font-medium
             transition-all duration-300 ease-out
             hover:bg-indigo-600
             hover:-translate-y-0.5
             hover:scale-[1.02]
             hover:shadow-[0_10px_30px_rgba(99,102,241,0.35)]
             active:scale-[0.98]"
        >
          Login
        </button>

        {/* Footer */}
        <p className="text-gray-400 text-sm text-center mt-4">
          Don&apos;t have an account?{" "}
          <Link
            to="/signUp"
            className="text-indigo-400 hover:text-indigo-300 hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
