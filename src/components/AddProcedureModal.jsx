// src/components/AddProcedureModal.jsx
import React, { useRef, useState, useEffect } from "react";
import axios from "../utils/axiosInstance";
import ReactQuill from "react-quill";
import ResponseModal from "./ResponseModal";
import "react-quill/dist/quill.snow.css";

const AddProcedureModal = ({ isOpen, onClose, onSuccess }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  // local toast (we use this for errors inside the modal)
  const [toast, setToast] = useState({
    open: false,
    type: "info",
    title: "",
    message: "",
    duration: 1500,
    position: "top-right",
  });
  const showToast = (cfg) => setToast((t) => ({ ...t, open: true, ...cfg }));
  const closeToast = () => setToast((t) => ({ ...t, open: false }));

  const quillRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setName("");
    setDescription("");
    setContent("");
  }, [isOpen]);

  if (!isOpen) return null;

  const modules = {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (!name.trim()) {
      showToast({
        type: "info",
        title: "Missing Name",
        message: "Please provide a procedure name.",
      });
      return;
    }

    try {
      setLoading(true);

      // 1) Create the procedure (no trailing slash!)
      const res = await axios.post("/procedures", {
        name: name.trim(),
        description: description.trim() || null,
      });
      const created = res.data; // ProcedureOut
      const pid = created.id_procedure;

      // 2) Save the HTML content to storage if provided
      if (pid && content && content.trim()) {
        await axios.post(`/procedures/${pid}/content`, { content });
      }

      // Parent handles success toast + refresh
      onSuccess?.();
      onClose?.();
    } catch (err) {
      console.error("Error adding procedure:", err);
      showToast({
        type: "error",
        title: "Save Failed",
        message:
          err?.response?.data?.detail ||
          "Network or server error while saving the procedure.",
        duration: 1000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-3xl relative">
          <button
            className="absolute top-2 right-3 text-xl text-gray-500 hover:text-red-600"
            onClick={onClose}
            disabled={loading}
            aria-label="Close"
          >
            ×
          </button>

          <h2 className="text-xl font-semibold mb-4">Add New Procedure</h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="Procedure name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border p-2 rounded"
              required
              disabled={loading}
            />

            <input
              type="text"
              placeholder="Short description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="border p-2 rounded"
              disabled={loading}
            />

            <div className="space-y-2">
              <label className="block font-semibold text-xl mb-2">
                Content
              </label>
              <ReactQuill
                ref={quillRef}
                theme="snow"
                value={content}
                onChange={setContent}
                modules={modules}
                readOnly={loading}
                placeholder=""
                className="bg-white"
                style={{ height: "250px", marginBottom: "50px" }}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-4 py-2 text-white rounded ${
                  loading ? "bg-blue-300" : "bg-blue-600 hover:bg-blue-700"
                }`}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Procedure"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Local error toast (if any) */}
      <ResponseModal
        open={toast.open}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        duration={toast.duration}
        position={toast.position}
        onClose={closeToast}
      />
    </>
  );
};

export default AddProcedureModal;
