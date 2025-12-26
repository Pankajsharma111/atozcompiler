import { useParams, useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { useEffect, useState } from "react";
import { api_base_url } from "../help";
import { toast } from "react-toastify";

const Share = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fontSize, setFontSize] = useState(14);
  const [forking, setForking] = useState(false);

  /* ================= FILE NAME ================= */
  const getFileName = (project) => {
    if (!project) return "";
    const base = project.name.replace(/\s+/g, "_");
    const extMap = {
      python: "py",
      javascript: "js",
      java: "java",
      c: "c",
      cpp: "cpp",
      bash: "sh",
    };
    return `${base}.${extMap[project.projLanguage] || "txt"}`;
  };

  /* ================= MONACO LANGUAGE ================= */
  const getEditorLanguage = (lang) => {
    const map = {
      python: "python",
      javascript: "javascript",
      java: "java",
      c: "c",
      cpp: "cpp",
      bash: "shell",
    };
    return map[lang] || "plaintext";
  };

  /* ================= FETCH SHARED PROJECT ================= */
  useEffect(() => {
    fetch(`${api_base_url}/share/${token}`)
      .then((res) => res.json())
      .then((data) => {
        setProject(data);
        setLoading(false);
      })
      .catch(() => {
        toast.error("Failed to load shared project");
        setLoading(false);
      });
  }, [token]);

  /* ================= FORK HANDLER ================= */
  const handleFork = async () => {
    if (forking) return;
    setForking(true);

    const authToken = localStorage.getItem("token");

    // Not logged in → go to login
    if (!authToken) {
      localStorage.setItem("autoFork", "true");
      localStorage.setItem("forkToken", token);
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(`${api_base_url}/fork/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: authToken }),
      });

      const data = await res.json();

      if (data.success) {
        navigate(`/editor/${data.projectId}`);
      } else {
        toast.error(data.msg);
        setForking(false);
      }
    } catch {
      toast.error("Fork failed");
      setForking(false);
    }
  };

  /* ================= AUTO FORK AFTER LOGIN ================= */
  useEffect(() => {
    const autoFork = localStorage.getItem("autoFork");
    const authToken = localStorage.getItem("token");

    if (autoFork && authToken && project) {
      localStorage.removeItem("autoFork");
      handleFork();
    }
  }, [project]); // ✅ depends ONLY on project

  /* ================= RENDER ================= */
  if (loading) {
    return (
      <p className="text-center mt-20 text-gray-400">
        Loading…
      </p>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4 border-b border-slate-700">
        <div>
          <h2 className="text-lg font-semibold">{getFileName(project)}</h2>
          <p className="text-sm text-gray-400">Read-only shared file</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Font size */}
          <button
            onClick={() => setFontSize((s) => Math.max(12, s - 1))}
            className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600"
          >
            A−
          </button>

          <button
            onClick={() => setFontSize((s) => Math.min(22, s + 1))}
            className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600"
          >
            A+
          </button>

          <button
            onClick={handleFork}
            disabled={forking}
            className="bg-indigo-500 hover:bg-indigo-600
                       disabled:opacity-50
                       px-4 py-2 rounded-lg transition"
          >
            {forking ? "Forking..." : "Fork Project"}
          </button>
        </div>
      </div>

      {/* Editor */}
      <Editor
        height="90vh"
        theme="vs-dark"
        language={getEditorLanguage(project.projLanguage)}
        value={project.code}
        options={{
          readOnly: true,
          fontSize,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
        }}
      />
    </div>
  );
};

export default Share;
