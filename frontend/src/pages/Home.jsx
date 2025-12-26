import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Select from "react-select";
import { api_base_url } from "../help";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import pythonLogo from "../assets/languages/python.png";
import jsLogo from "../assets/languages/js.png";
import cppLogo from "../assets/languages/cpp.png";
import cLogo from "../assets/languages/c.png";
import javaLogo from "../assets/languages/java.png";
import bashLogo from "../assets/languages/bash.png";

const Home = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState(null);
  const [languageOptions, setLanguageOptions] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState(null);

  const [isCreateModelShow, setIsCreateModelShow] = useState(false);
  const [isEditModelShow, setIsEditModelShow] = useState(false);

  const [name, setName] = useState("");
  const [editProjId, setEditProjId] = useState("");

  const logos = {
    python: pythonLogo,
    javascript: jsLogo,
    cpp: cppLogo,
    c: cLogo,
    java: javaLogo,
    bash: bashLogo,
  };

  /* ================= FILE NAME ================= */
  const getFileName = (project) => {
    const base = project.name.replace(/\s+/g, "_");
    const ext = {
      python: "py",
      javascript: "js",
      java: "java",
      c: "c",
      cpp: "cpp",
      bash: "sh",
    }[project.projLanguage];

    return `${base}.${ext}`;
  };

  /* ================= SHARE ================= */
  const shareProject = (projectId) => {
    fetch(api_base_url + "/shareProject", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId,
        token: localStorage.getItem("token"),
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          navigator.clipboard.writeText(data.shareLink);
          toast.success("Share link copied!");
        } else {
          toast.error(data.msg);
        }
      });
  };

  const customStyles = {
    control: (base) => ({
      ...base,
      backgroundColor: "#0f172a",
      borderColor: "#334155",
      padding: "6px",
      borderRadius: "12px",
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: "#020617",
      borderRadius: "12px",
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isFocused ? "#1e293b" : "#020617",
      color: "#e5e7eb",
      cursor: "pointer",
    }),
    singleValue: (base) => ({ ...base, color: "#e5e7eb" }),
    placeholder: (base) => ({ ...base, color: "#9ca3af" }),
  };

  const getRunTimes = async () => {
    const res = await fetch("https://emkc.org/api/v2/piston/runtimes");
    const data = await res.json();
    const langs = ["c", "c++", "java", "python", "javascript", "bash"];

    setLanguageOptions(
      data
        .filter((r) => langs.includes(r.language))
        .map((r) => ({
          label: `${r.language} (${r.version})`,
          value: r.language === "c++" ? "cpp" : r.language,
          version: r.version,
        }))
    );
  };

  const getProjects = () => {
    fetch(api_base_url + "/getProjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: localStorage.getItem("token") }),
    })
      .then((res) => res.json())
      .then((data) =>
        data.success ? setProjects(data.projects) : toast.error(data.msg)
      );
  };

  useEffect(() => {
    getProjects();
    getRunTimes();
  }, []);

  const createProj = () => {
    fetch(api_base_url + "/createProj", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        projLanguage: selectedLanguage.value,
        version: selectedLanguage.version,
        token: localStorage.getItem("token"),
      }),
    })
      .then((res) => res.json())
      .then((data) =>
        data.success
          ? navigate("/editor/" + data.projectId)
          : toast.error(data.msg)
      );
  };

  const deleteProject = (id) => {
    if (!confirm("Delete this project?")) return;
    fetch(api_base_url + "/deleteProject", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: id,
        token: localStorage.getItem("token"),
      }),
    }).then(() => getProjects());
  };

  const updateProj = () => {
    fetch(api_base_url + "/editProject", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: editProjId,
        name,
        token: localStorage.getItem("token"),
      }),
    }).then(() => {
      setIsEditModelShow(false);
      setName("");
      setEditProjId("");
      getProjects();
    });
  };

  return (
    <div className="min-h-screen bg-[#020617] text-gray-200">
      <Navbar />
      {/* Header */}
      <div className="px-[100px] mt-8 flex justify-between items-center">
        <h2 className="text-2xl font-semibold">👋 Welcome back</h2>
        <button
          onClick={() => setIsCreateModelShow(true)}
          className="px-6 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600
                     hover:shadow-[0_0_30px_rgba(99,102,241,0.4)]
                     transition-all"
        >
          + New Project
        </button>
      </div>
      {/* Projects */}
      <div className="px-[100px] mt-6 grid gap-5 pb-12">
        {projects && projects.length > 0 ? (
          projects.map((project) => (
            <div
              key={project._id}
              onClick={() => navigate("/editor/" + project._id)}
              className="group cursor-pointer flex justify-between items-center
                         p-5 rounded-2xl bg-[#0f172a]
                         hover:-translate-y-1
                         hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]
                         transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="bg-white p-2 rounded-xl">
                  <img
                    src={logos[project.projLanguage]}
                    className="w-[60px] h-[50px] object-contain"
                    alt=""
                  />
                </div>
                <div>
                  <h3 className="text-md font-medium group-hover:text-indigo-400">
                    {getFileName(project)}
                  </h3>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => shareProject(project)}
                  className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600"
                >
                  Share
                </button>
                <button
                  onClick={() => {
                    setIsEditModelShow(true);
                    setEditProjId(project._id);
                    setName(project.name);
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteProject(project._id)}
                  className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-400 mt-6">No projects found.</p>
        )}
      </div>
      {/* CREATE MODAL */}{" "}
      {isCreateModelShow && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center">
          {" "}
          <div className="relative bg-[#0f172a] w-[380px] p-6 rounded-2xl shadow-xl">
            {" "}
            <button
              onClick={() => {
                setIsCreateModelShow(false);
                setName("");
                setSelectedLanguage(null);
              }}
              className="absolute top-3 right-3 text-gray-400 hover:text-white"
            >
              {" "}
              ✕{" "}
            </button>{" "}
            <h3 className="text-xl font-semibold mb-4">Create Project</h3>{" "}
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Project name"
              className="w-full mb-3 px-4 py-3 rounded-xl bg-[#020617] border border-slate-700"
            />{" "}
            <Select
              styles={customStyles}
              options={languageOptions}
              onChange={setSelectedLanguage}
              placeholder="Select language"
            />{" "}
            {selectedLanguage && (
              <button
                onClick={createProj}
                className="mt-4 w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600"
              >
                {" "}
                Create Project{" "}
              </button>
            )}{" "}
          </div>{" "}
        </div>
      )}
      {/* EDIT MODAL */}
      {isEditModelShow && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="relative bg-[#0f172a] w-[380px] p-6 rounded-2xl shadow-xl">
            <button
              onClick={() => {
                setIsEditModelShow(false);
                setName("");
                setEditProjId("");
              }}
              className="absolute top-3 right-3 text-gray-400 hover:text-white"
            >
              ✕
            </button>

            <h3 className="text-xl font-semibold mb-4">Update Project Name</h3>

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full mb-4 px-4 py-3 rounded-xl
                   bg-[#020617] border border-slate-700"
            />

            <button
              onClick={updateProj}
              className="w-full py-3 rounded-xl
                   bg-indigo-500 hover:bg-indigo-600"
            >
              Update
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
