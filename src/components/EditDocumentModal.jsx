import React, { useState, useEffect } from "react";
import axiosInstance from "../utils/axiosInstance";
import ResponseModal from "./ResponseModal";

const EditDocumentModal = ({
  isOpen,
  onClose,
  documentData,
  onSaveSuccess,
}) => {
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);

  // Top-right toast (same behavior as Register page)
  const [toast, setToast] = useState({
    open: false,
    type: "info",
    title: "",
    message: "",
    duration: 1500,
  });
  const closeToast = () => setToast((t) => ({ ...t, open: false }));

  useEffect(() => {
    if (documentData && isOpen) {
      setTitre(documentData.titre || "");
      setDescription(documentData.description || "");
      // allow array or string input for tags
      const asString = Array.isArray(documentData.tags)
        ? documentData.tags.join(", ")
        : documentData.tags || "";
      setTags(asString);
    }
  }, [documentData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const payload = {
      titre: (titre || "").trim(),
      description: (description || "").trim(),
      tags: (tags || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    if (!payload.titre) {
      setToast({
        open: true,
        type: "info",
        title: "Missing Title",
        message: "Please provide a title before saving.",
        duration: 1000,
      });
      return;
    }

    try {
      setLoading(true);
      // prefer id, fallback to id_document if needed
      const id = documentData?.id ?? documentData?.id_document;
      await axiosInstance.put(`/documents/update/${id}`, payload);

      // success toast first (visible even after the modal closes)
      setToast({
        open: true,
        type: "success",
        title: "Update Successful",
        message: "Your changes have been saved.",
        duration: 1500,
      });

      onSaveSuccess?.(); // refresh parent list
      onClose?.(); // close the modal
    } catch (err) {
      console.error("Update failed", err);
      setToast({
        open: true,
        type: "error",
        title: "Update Failed",
        message:
          err?.response?.data?.detail ||
          "We couldn't save the changes. Please try again.",
        duration: null, // stays until user closes
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 shadow-lg relative">
            <button
              onClick={onClose}
              className="absolute top-2 right-3 text-gray-500 hover:text-red-600"
              aria-label="Close"
              disabled={loading}
            >
              &times;
            </button>

            <h2 className="text-xl font-semibold mb-4">Edit Document</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium">Title</label>
                <input
                  type="text"
                  value={titre}
                  onChange={(e) => setTitre(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  rows="3"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  placeholder="e.g. finance, report, Q3"
                  disabled={loading}
                />
              </div>

              <div className="flex justify-end gap-2 mt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-gray-300 rounded"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-white rounded ${
                    loading
                      ? "bg-blue-300 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Top-right toast, always mounted so it shows even after modal closes */}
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

export default EditDocumentModal;
