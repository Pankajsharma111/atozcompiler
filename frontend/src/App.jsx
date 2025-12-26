import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import NoPage from "./pages/NoPage";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import Editor from "./pages/Editor";
import Share from "./pages/Share";

const App = () => {
  return (
    <BrowserRouter>
      <RouteHandler />
    </BrowserRouter>
  );
};

const RouteHandler = () => (
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/signUp" element={<SignUp />} />
    <Route path="/login" element={<Login />} />
    <Route path="/editor/:id" element={<Editor />} />
    <Route path="/share/:token" element={<Share />} />
    <Route path="*" element={<NoPage />} />
  </Routes>
);

export default App;
