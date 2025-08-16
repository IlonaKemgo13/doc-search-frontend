// src/pages/ProcedureDetails.jsx
import React, { useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import axiosInstance from "../utils/axiosInstance";
import ResponseModal from "../components/ResponseModal";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const ProcedureDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const role = JSON.parse(localStorage.getItem("user"))?.role || "reader";

  const [procedure, setProcedure] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const contentRef = useRef(null);

  // Toast / Confirm
  const [toast, setToast] = useState({
    open: false,
    type: "info", // success | error | info | warning | confirm
    title: "",
    message: "",
    duration: 1500,
    position: "top-right",
    confirmText: "Yes",
    cancelText: "No",
    onConfirm: null,
    destructive: false,
  });
  const showToast = (cfg) => setToast((t) => ({ ...t, open: true, ...cfg }));
  const closeToast = () =>
    setToast((t) => ({ ...t, open: false, onConfirm: null }));

  // Edit Modal state
  const [editOpen, setEditOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editContent, setEditContent] = useState("");

  const quillModules = {
    toolbar: {
      container: [
        [{ header: [1, 2, 3, false] }],
        ["bold", "italic", "underline", "strike"],
        [{ list: "ordered" }, { list: "bullet" }],
        [{ indent: "-1" }, { indent: "+1" }],
        ["link", "clean"],
      ],
    },
    history: { delay: 500, maxStack: 100, userOnly: true },
    clipboard: { matchVisual: false },
  };

  const fetchProcedure = async () => {
    try {
      setLoading(true);
      setErrorText("");
      const res = await axiosInstance.get(`/procedures/${id}`);
      setProcedure(res.data);
    } catch (err) {
      console.error("Error fetching procedure:", err);
      setErrorText("Failed to load procedure details.");
      showToast({
        type: "error",
        title: "Load Failed",
        message: "Could not load procedure details.",
        duration: 1000,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProcedure();
    // eslint-disable-next-line
  }, [id]);

  // style links in on-screen HTML content
  useEffect(() => {
    if (!procedure || !contentRef.current) return;
    const root = contentRef.current;
    const anchors = root.querySelectorAll("a");
    anchors.forEach((a) => {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.classList.add("underline", "text-blue-600", "hover:text-blue-700");
    });
  }, [procedure]);

  const renderTextWithLinks = (text) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.split(urlRegex).map((part, idx) =>
      urlRegex.test(part) ? (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline hover:text-blue-700"
        >
          {part}
        </a>
      ) : (
        <span key={idx}>{part}</span>
      )
    );
  };

  // ----- PRINT (keeps links clickable, shows description) -----
  const handlePrint = () => {
    if (!procedure) return;

    const escapeHtml = (s = "") =>
      String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

    const linkifyToHtml = (s = "") => {
      const text = escapeHtml(s);
      const urlRegex =
        /((?:https?:\/\/)?(?:www\.)?[^\s<>"']+\.[^\s<>"']+(?:\/[^\s<>"']*)?)/gi;
      return text.replace(urlRegex, (m) => {
        const href =
          m.startsWith("http://") || m.startsWith("https://")
            ? m
            : `https://${m}`;
        return <a href="${href}">${escapeHtml(m)}</a>;
      });
    };

    const title = procedure.name ?? "Procedure";
    const descText =
      typeof procedure.description === "string" ? procedure.description : "";
    const descHtml = descText ? (
      <p class="desc">${linkifyToHtml(descText)}</p>
    ) : (
      ""
    );
    const htmlContent =
      procedure.content || "<p class='muted'>No content available.</p>";

    const w = window.open("", "_blank");
    if (!w) return;

    w.document.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)} — Print</title>
<style>
  @page { margin: 16mm; }          /* you can reduce margins here */
  html, body { padding:0; margin:0; }
  body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; color:#111827; }
  h1 { font-size: 22px; margin: 0 0 6px; }
  .desc { color:#4b5563; margin: 0 0 16px; }
  .content { margin-top: 12px; }
  .content a, .desc a { color:#1d4ed8; text-decoration: underline; }
  .content img { max-width: 100%; height: auto; }
  .muted { color:#6b7280; }
  hr { border:0; border-top:1px solid #e5e7eb; margin: 8px 0 12px; }
  a[href]::after { content: ""; }  /* don't append visible URLs */
</style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  ${descHtml}
  <hr />
  <div class="content">${htmlContent}</div>

  <script>
    // Ensure all anchors are absolute so the PDF keeps them clickable
    (function normalizeLinks(){
      var anchors = document.querySelectorAll('a[href]');
      anchors.forEach(function(a){
        try {
          var href = a.getAttribute('href') || '';
          if (!href) return;
          if (!/^https?:\\/\\//i.test(href)) {
            href = 'https://' + href.replace(/^\\/+/, '');
          }
          a.setAttribute('href', href);
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener');
          a.style.pointerEvents = 'auto';
        } catch(e){}
      });
    })();
    setTimeout(function(){
      window.print();
      window.close();
    }, 150);
  </script>
</body>
</html>`);
    w.document.close();
    w.focus();
  };

  // ----- Admin Edit/Delete -----
  const openEdit = () => {
    if (!procedure) return;
    setEditName(procedure.name || "");
    setEditDesc(procedure.description || "");
    setEditContent(procedure.content || "");
    setEditOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editName.trim()) {
      showToast({
        type: "info",
        title: "Missing Name",
        message: "Please enter a procedure name.",
      });
      return;
    }
    try {
      setEditLoading(true);
      await axiosInstance.put(`/procedures/${id}`, {
        name: editName.trim(),
        description: editDesc.trim() || null,
      });
      await axiosInstance.post(`/procedures/${id}/content`, {
        content: editContent || "",
      });

      await fetchProcedure();
      setEditOpen(false);
      showToast({
        type: "success",
        title: "Updated",
        message: "Procedure updated successfully.",
      });
    } catch (err) {
      console.error("Update failed:", err);
      showToast({
        type: "error",
        title: "Update Failed",
        message:
          err?.response?.data?.detail ||
          "Could not update the procedure. Please try again.",
        duration: 3500,
      });
    } finally {
      setEditLoading(false);
    }
  };

  const confirmDelete = () => {
    showToast({
      type: "confirm",
      title: "Delete Procedure?",
      message:
        "This will permanently remove the procedure and its content. Continue?",
      duration: null,
      confirmText: "Delete",
      cancelText: "Cancel",
      destructive: true,
      onConfirm: doDelete,
    });
  };

  const doDelete = async () => {
    closeToast();
    try {
      await axiosInstance.delete(`/procedures/${id}`);
      showToast({
        type: "success",
        title: "Deleted",
        message: "Procedure deleted successfully.",
      });
      setTimeout(() => navigate("/procedures"), 800);
    } catch (err) {
      console.error("Delete failed:", err);
      showToast({
        type: "error",
        title: "Delete Failed",
        message:
          err?.response?.data?.detail ||
          "Could not delete the procedure. Please try again.",
        duration: 3000,
      });
    }
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-6 overflow-y-auto">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex gap-2">
              <Link to="/procedures" className="text-blue-600 hover:underline">
                &larr; Back to Procedures
              </Link>
              {/* Print visible to all users */}
            </div>

            <div className="flex gap-2">
              <button
                onClick={handlePrint}
                className="bg-green-500 hover:bg-green-600 text-white text-sm px-4 py-2 rounded"
              >
                Print
              </button>
              {/* Admin actions */}
              {role === "admin" && procedure && (
                <div className="flex gap-2">
                  <button
                    onClick={openEdit}
                    className="bg-blue-500 hover:bg-blue-600 text-white text-sm px-4 py-2 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="bg-red-500 hover:bg-red-600 text-white text-sm px-4 py-2 rounded"
                  >
                    x Delete
                  </button>
                </div>
              )}
            </div>
          </div>

          {loading ? (
            <div className="text-center text-gray-600">Loading...</div>
          ) : errorText ? (
            <div className="text-center text-red-600">{errorText}</div>
          ) : !procedure ? (
            <div className="text-center text-gray-500">No procedure found.</div>
          ) : (
            <div className="max-w-4xl mx-auto bg-white shadow rounded p-6 mt-6">
              <h1 className="text-2xl font-bold mb-1">{procedure.name}</h1>
              <p className="text-gray-600 mb-4">
                {renderTextWithLinks(procedure.description)}
              </p>

              <div className="border-t pt-4">
                <style>{`
                  .prose-content a { color: #2563eb; text-decoration: underline; }
                  .prose-content a:hover { color: #1d4ed8; }
                `}</style>

                <div
                  ref={contentRef}
                  className="prose-content"
                  dangerouslySetInnerHTML={{
                    __html:
                      procedure.content ||
                      "<p class='text-gray-500'>No content available.</p>",
                  }}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Toast / Confirm */}
      <ResponseModal
        open={toast.open}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        duration={toast.duration}
        position={toast.position}
        onClose={closeToast}
        onConfirm={toast.onConfirm}
        confirmText={toast.confirmText}
        cancelText={toast.cancelText}
        destructive={toast.destructive}
      />

      {/* Edit Modal */}
      {editOpen && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-3xl relative">
            <button
              className="absolute top-2 right-3 text-xl text-gray-500 hover:text-red-600"
              onClick={() => setEditOpen(false)}
              disabled={editLoading}
              aria-label="Close"
            >
              ×
            </button>

            <h2 className="text-xl font-semibold mb-4">Edit Procedure</h2>

            <div className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Procedure name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="border p-2 rounded"
                disabled={editLoading}
              />
              <input
                type="text"
                placeholder="Short description"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="border p-2 rounded"
                disabled={editLoading}
              />

              <div className="space-y-2">
                <label className="block font-semibold text-xl mb-2">
                  Content
                </label>
                <ReactQuill
                  theme="snow"
                  value={editContent}
                  onChange={setEditContent}
                  modules={quillModules}
                  readOnly={editLoading}
                  className="bg-white"
                  style={{ height: "250px", marginBottom: "50px" }}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded"
                  onClick={() => setEditOpen(false)}
                  disabled={editLoading}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className={`px-4 py-2 text-white rounded ${
                    editLoading
                      ? "bg-blue-300"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                  disabled={editLoading}
                >
                  {editLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProcedureDetails;
