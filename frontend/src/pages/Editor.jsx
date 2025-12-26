import React, { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Editor2 from "@monaco-editor/react";
import { useParams } from "react-router-dom";
import { api_base_url } from "../help";
import { toast } from "react-toastify";

const Editor = () => {
  const { id } = useParams();

  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState(false);
  const [data, setData] = useState(null);

  /* ================= FONT SIZE ================= */
  const [fontSize, setFontSize] = useState(14);

  const increaseFont = () => setFontSize((f) => Math.min(f + 1, 22));
  const decreaseFont = () => setFontSize((f) => Math.max(f - 1, 10));

  /* ================= SPLIT ================= */
  const containerRef = useRef(null);
  const [editorWidth, setEditorWidth] = useState(50);
  const isDragging = useRef(false);

  const startDrag = () => (isDragging.current = true);
  const stopDrag = () => (isDragging.current = false);

  const onDrag = (e) => {
    if (!isDragging.current || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const percent = ((e.clientX - rect.left) / rect.width) * 100;

    if (percent > 25 && percent < 75) {
      setEditorWidth(percent);
    }
  };

  /* ================= FILE NAME ================= */
  const getFileName = () => {
    if (!data) return "file";
    const base = data.name.replace(/\s+/g, "_");

    const ext = {
      python: "py",
      javascript: "js",
      java: "java",
      c: "c",
      cpp: "cpp",
      bash: "sh",
    }[data.projLanguage];

    return `${base}.${ext}`;
  };

  /* ================= FETCH ================= */
  useEffect(() => {
    fetch(`${api_base_url}/getProject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: localStorage.getItem("token"),
        projectId: id,
      }),
    })
      .then((r) => r.json())
      .then((r) => {
        if (r.success) {
          setCode(r.project.code || "");
          setData(r.project);
        } else toast.error(r.msg);
      });
  }, [id]);

  /* ================= SAVE ================= */
  const saveProject = () => {
    fetch(`${api_base_url}/saveProject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: localStorage.getItem("token"),
        projectId: id,
        code: code.trim(),
      }),
    })
      .then((r) => r.json())
      .then((r) => (r.success ? toast.success(r.msg) : toast.error(r.msg)));
  };

  /* ================= CTRL + S ================= */
  useEffect(() => {
    const h = (e) => {
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        saveProject();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [code]);

  /* ================= RUN ================= */
  const runProject = () => {
    fetch("https://emkc.org/api/v2/piston/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language: data.projLanguage,
        version: data.version,
        files: [{ filename: getFileName(), content: code }],
      }),
    })
      .then((r) => r.json())
      .then((r) => {
        setOutput(r.run.output);
        setError(r.run.code === 1);
      });
  };

  return (
    <>
      <Navbar />

      <div
        ref={containerRef}
        className="flex relative"
        style={{ height: "calc(100vh - 80px)" }}
        onMouseMove={onDrag}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
      >
        {/* ================= EDITOR ================= */}
        <div
          style={{ width: `${editorWidth}%` }}
          className="bg-[#020617] border-r border-slate-800"
        >
          <div
            className="h-[50px] px-4 flex justify-between items-center
                          bg-[#0f172a] border-b border-slate-800"
          >
            <p className="text-sm text-gray-200">{getFileName()}</p>

            <div className="flex gap-2">
              <button onClick={decreaseFont} className=" px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600">
                A-
              </button>
              <button onClick={increaseFont} className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600">
                A+
              </button>
              <button
                onClick={saveProject}
                className="flex items-center gap-2 px-5 py-1.5
             rounded-md text-sm font-semibold
             bg-gradient-to-r from-indigo-500 to-indigo-600
             text-white
             transition-all duration-200
             hover:from-indigo-600 hover:to-indigo-700
             hover:-translate-y-[1px]
             hover:shadow-[0_8px_24px_rgba(99,102,241,0.45)]
             active:scale-[0.96]"
              >
                Save
                <span className="text-xs text-slate-400">(Ctrl+S)</span>
              </button>
            </div>
          </div>

          <Editor2
            height="calc(100% - 50px)"
            theme="vs-dark"
            value={code}
            language={data?.projLanguage}
            onChange={(v) => setCode(v || "")}
            options={{
              fontSize,
              minimap: { enabled: false },
            }}
          />
        </div>

        {/* ================= SPLITTER ================= */}
        <div
          onMouseDown={startDrag}
          className="w-1 bg-slate-700 cursor-col-resize
                     hover:bg-indigo-500 transition"
        />

        {/* ================= OUTPUT ================= */}
        <div
          style={{ width: `${100 - editorWidth}%` }}
          className="bg-[#020617] flex flex-col"
        >
          <div
            className="h-[50px] px-4 flex justify-between items-center
                          bg-[#0f172a] border-b border-slate-800"
          >
            <p className="text-sm text-gray-300">Output</p>

            <button
              onClick={runProject}
              className="flex items-center gap-2 px-5 py-1.5
             rounded-md text-sm font-semibold
             bg-gradient-to-r from-indigo-500 to-indigo-600
             text-white
             transition-all duration-200
             hover:from-indigo-600 hover:to-indigo-700
             hover:-translate-y-[1px]
             hover:shadow-[0_8px_24px_rgba(99,102,241,0.45)]
             active:scale-[0.96]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-6 h-6"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
              Run
            </button>
          </div>

          <pre
            style={{ fontSize }}
            className={`flex-1 p-4 overflow-auto
                        ${error ? "text-red-400" : "text-green-400"}`}
          >
            {output || "Run code to see output..."}
          </pre>
        </div>
      </div>
    </>
  );
};

export default Editor;
