import React, { useState, useEffect } from "react";
import axios from "../utils/axiosInstance";
import ResponseModal from "./ResponseModal"; // same component used in Register page

const UploadModal = ({ isOpen, onClose, onUploadSuccess }) => {
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [id_categorie, setId_Categorie] = useState("");
  const [chemin_fichier, setChemin_Fichier] = useState(null);
  const [tags, setTags] = useState("");
  const [categories, setCategories] = useState([]);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDescription, setNewCategoryDescription] = useState("");

  // Toast state (like register page)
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
    setId_Categorie("");
    setChemin_Fichier(null);
    setTags("");
    setShowAddCategory(false);
    setNewCategoryName("");
    setNewCategoryDescription("");
  };

  const handleAddCategory = async () => {
    try {
      const res = await axios.post("/categories/", {
        nom_categorie: newCategoryName,
        description: newCategoryDescription,
      });
      const newCat = res.data;
      setCategories((prev) => [...prev, newCat]);
      setId_Categorie(newCat.id_categorie);
      setShowAddCategory(false);
      setNewCategoryName("");
      setNewCategoryDescription("");
      setToast({
        open: true,
        type: "success",
        title: "Category Added",
        message: "New category has been created successfully.",
        duration: 1500,
      });
    } catch (error) {
      console.error(error);
      setToast({
        open: true,
        type: "error",
        title: "Category Failed",
        message: "Failed to add new category.",
        duration: null,
      });
    }
  };

  // Fetch categories when modal opens
  useEffect(() => {
    if (isOpen) {
      axios
        .get("/categories")
        .then((res) => setCategories(res.data))
        .catch((err) => {
          console.error("Failed to fetch categories:", err);
        });
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();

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

    if (!id_categorie) {
      setToast({
        open: true,
        type: "info",
        title: "Missing Category",
        message: "Please select or create a category.",
        duration: 1000,
      });
      return;
    }

    const formData = new FormData();
    formData.append("titre", titre);
    formData.append("description", description);
    formData.append("tags", tags);
    formData.append("id_categorie", parseInt(id_categorie));
    formData.append("chemin_fichier", chemin_fichier);

    try {
      await axios.post("/documents/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // show toast first, like in register
      setToast({
        open: true,
        type: "success",
        title: "Upload Complete",
        message: "Your document was uploaded successfully.",
        duration: 1500,
      });

      onUploadSuccess?.();
      resetForm();
      onClose?.();
    } catch (error) {
      console.error("Upload failed:", error);
      setToast({
        open: true,
        type: "error",
        title: "Upload Failed",
        message: error?.response?.data?.detail || "Could not upload document.",
        duration: null, // stays until user closes
      });
    }
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded shadow w-full max-w-md relative">
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-red-600 font-bold"
              onClick={() => {
                resetForm();
                onClose?.();
              }}
            >
              &times;
            </button>

            <h2 className="text-xl font-semibold mb-4">Upload Document</h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Nom"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                className="border p-2 rounded"
              />

              <input
                type="text"
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="border p-2 rounded"
              />

              <input
                type="text"
                placeholder="Tags (comma separated, e.g. #rapport, #procédure)"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full border p-2 rounded mb-3"
              />

              <div>
                <label className="block mb-1 font-semibold">Category:</label>
                <select
                  value={id_categorie}
                  onChange={(e) => {
                    if (e.target.value === "add_new") {
                      setId_Categorie("");
                      setShowAddCategory(true);
                    } else {
                      setId_Categorie(e.target.value);
                      setShowAddCategory(false);
                    }
                  }}
                  className="border p-2 rounded w-full"
                >
                  <option value="">-- Select Category --</option>
                  {categories.map((cat) => (
                    <option key={cat.id_categorie} value={cat.id_categorie}>
                      {cat.nom_categorie}
                    </option>
                  ))}
                  <option value="add_new">+ Add New Category</option>
                </select>

                {showAddCategory && (
                  <div className="mt-2 border p-3 rounded bg-gray-50">
                    <input
                      type="text"
                      placeholder="New category name"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="border p-2 rounded w-full mb-2"
                    />

                    <input
                      type="text"
                      placeholder="New category description"
                      value={newCategoryDescription}
                      onChange={(e) =>
                        setNewCategoryDescription(e.target.value)
                      }
                      className="border p-2 rounded w-full mb-2"
                    />

                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="bg-green-500 text-white px-4 py-1 rounded"
                        onClick={handleAddCategory}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="bg-red-400 text-white px-4 py-1 rounded"
                        onClick={() => {
                          setShowAddCategory(false);
                          setNewCategoryName("");
                          setNewCategoryDescription("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <input
                type="file"
                onChange={(e) => setChemin_Fichier(e.target.files[0])}
                className="border p-2 rounded"
              />

              <button
                type="submit"
                className="bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
              >
                Upload
              </button>
            </form>
          </div>
        </div>
      )}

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

export default UploadModal;
