import React, { useState } from "react";
import axios from "../utils/axiosInstance";
import ResponseModal from "./ResponseModal";

const UploadDocumentModal = ({
  isOpen,
  onClose,
  categoryId,
  onUploadSuccess,
}) => {
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [chemin_fichier, setChemin_Fichier] = useState(null);
  const [loading, setLoading] = useState(false);

  // Same toast pattern as Register page
  const [toast, setToast] = useState({
    open: false,
    type: "info",
    title: "",
    message: "",
    duration: 1500,
  });
  const closeToast = () => setToast((t) => ({ ...t, open: false }));

  const resetForm = () => {
    setTitre("");
    setDescription("");
    setTags("");
    setChemin_Fichier(null);
  };

  const handleUpload = async () => {
    if (loading) return;

    if (!titre.trim()) {
      setToast({
        open: true,
        type: "info",
        title: "Missing Title",
        message: "Please enter a document title.",
        duration: 1000,
      });
      return;
    }
    if (!description.trim()) {
      setToast({
        open: true,
        type: "info",
        title: "Missing Description",
        message: "Please enter a description.",
        duration: 1000,
      });
      return;
    }
    if (!chemin_fichier) {
      setToast({
        open: true,
        type: "info",
        title: "No File Selected",
        message: "Please choose a file to upload.",
        duration: 1000,
      });
      return;
    }

    const formData = new FormData();
    formData.append("titre", titre.trim());
    formData.append("description", description.trim());
    formData.append("tags", tags);
    formData.append("chemin_fichier", chemin_fichier);
    formData.append("id_categorie", String(categoryId));

    try {
      setLoading(true);
      await axios.post("/documents/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Show toast FIRST (like Register)
      setToast({
        open: true,
        type: "success",
        title: "Upload Complete",
        message: "Your document was uploaded successfully.",
        duration: 1500,
      });

      // Then refresh, reset, close
      onUploadSuccess?.();
      resetForm();
      onClose?.();
    } catch (err) {
      console.error("Failed to upload", err);
      setToast({
        open: true,
        type: "error",
        title: "Upload Failed",
        message:
          err?.response?.data?.detail ||
          "We couldn't upload the document. Please try again.",
        duration: null, // manual close for errors
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Render the modal only when open, but keep the toast ALWAYS mounted */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow w-full max-w-md relative">
            <button
              onClick={() => {
                resetForm();
                onClose?.();
              }}
              className="absolute top-2 right-2 text-gray-500 hover:text-red-600"
              disabled={loading}
              aria-label="Close"
            >
              &times;
            </button>

            <h2 className="text-xl font-semibold mb-4">Upload Document</h2>

            <input
              type="text"
              placeholder="Title"
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
              className="w-full border p-2 rounded mb-3"
              disabled={loading}
            />

            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border p-2 rounded mb-3"
              disabled={loading}
            />

            <input
              type="text"
              placeholder="Tags (comma separated, e.g. #rapport, #procédure)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full border p-2 rounded mb-3"
              disabled={loading}
            />

            <input
              type="file"
              onChange={(e) => setChemin_Fichier(e.target.files?.[0] || null)}
              className="w-full mb-4"
              disabled={loading}
            />

            <button
              onClick={handleUpload}
              className={`text-white px-4 py-2 rounded ${
                loading
                  ? "bg-green-300 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700"
              }`}
              disabled={loading}
            >
              {loading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </div>
      )}

      {/* Top-right response modal/toast (like Register page) */}
      <ResponseModal
        open={toast.open}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        duration={toast.duration}
        onClose={closeToast}
        position="top-right"
      />
    </>
  );
};

export default UploadDocumentModal;
