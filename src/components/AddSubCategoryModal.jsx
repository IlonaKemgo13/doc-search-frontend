import React, { useState, useEffect } from "react";
import axiosInstance from "../utils/axiosInstance";

const AddSubcategoryModal = ({
  isOpen,
  onClose,
  parentId,
  onSubcategoryAdded,
  showToast,
}) => {
  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setNom("");
    setDescription("");
  }, [isOpen]);

  const handleAdd = async () => {
    if (loading) return;
    if (!nom.trim()) {
      showToast?.(
        "info",
        "Missing Name",
        "Please enter a subcategory name.",
        1000
      );
      return;
    }

    try {
      setLoading(true);
      const res = await axiosInstance.post("/categories/", {
        nom_categorie: nom.trim(),
        description: description.trim(),
        parent_id: parentId,
      });

      showToast?.(
        "success",
        "Subcategory Added",
        `“${res.data?.nom_categorie || nom}” was created successfully.`,
        1500
      );

      onSubcategoryAdded?.(res.data);
      setNom("");
      setDescription("");
      onClose?.();
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.message ||
        "Failed to add subcategory.";
      showToast?.("error", "Add Failed", msg, null);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded shadow w-full max-w-md relative">
        <button
          onClick={() => {
            setNom("");
            setDescription("");
            onClose?.();
          }}
          className="absolute top-2 right-2 text-gray-500 hover:text-red-600"
          aria-label="Close"
          disabled={loading}
        >
          &times;
        </button>

        <h2 className="text-xl font-semibold mb-4">Add Subcategory</h2>

        <input
          type="text"
          placeholder="Subcategory Name"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          className="w-full border p-2 rounded mb-3"
          disabled={loading}
        />
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border p-2 rounded mb-4"
          rows={4}
          disabled={loading}
        />
        <button
          onClick={handleAdd}
          className={`text-white px-4 py-2 rounded ${
            loading
              ? "bg-blue-300 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
          disabled={loading}
        >
          {loading ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
};

export default AddSubcategoryModal;
