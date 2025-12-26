import React from "react";
import logo from "../images/logos/logo.png";
import { useNavigate, NavLink } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("isLoggedIn");
    navigate("/login", { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `relative text-lg px-1 py-1 transition-all duration-300
     ${
       isActive
         ? "text-indigo-400"
         : "text-gray-300 hover:text-indigo-400"
     }
     after:content-[''] after:absolute after:left-0 after:-bottom-1
     after:h-[2px] after:w-0 after:bg-indigo-400
     after:transition-all after:duration-300
     ${isActive ? "after:w-full" : "hover:after:w-full"}`;

  return (
    <header className="sticky top-0 z-50
                       bg-[#020617]/80 backdrop-blur
                       border-b border-slate-800">
      <div className="flex items-center justify-between px-[100px] h-[80px]">

        {/* Logo */}
        <div
          onClick={() => navigate("/")}
          className="flex items-center cursor-pointer group"
        >
          <img
            src={logo}
            alt="KodeBase"
            className="w-[150px] object-contain
                       transition-transform duration-300
                       group-hover:scale-105"
          />
        </div>

        {/* Navigation */}
        <nav className="flex items-center gap-8 text-sm font-medium">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>

          <NavLink to="/services" className={navLinkClass}>
            Services
          </NavLink>

          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>

          {/* Divider */}
          <span className="h-5 w-px bg-slate-700 mx-2" />

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg
                       bg-red-500/90 text-white text-sm
                       transition-all duration-300
                       hover:bg-red-600
                       hover:-translate-y-0.5
                       hover:shadow-[0_8px_25px_rgba(239,68,68,0.4)]
                       active:scale-95"
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
