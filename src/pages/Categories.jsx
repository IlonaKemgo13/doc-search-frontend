// src/pages/Categories.jsx
import React, { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import AddCategoryModal from "../components/AddCategoryModal";
import ResponseModal from "../components/ResponseModal";
import { useNavigate } from "react-router-dom";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const role = JSON.parse(localStorage.getItem("user"))?.role || "reader";
  const [loading, setLoading] = useState(false);

  // parent-owned toast (top-right)
  const [toast, setToast] = useState({
    open: false,
    type: "info", // success | error | info | warning | confirm
    title: "",
    message: "",
    duration: 1500,
  });
  const showToast = (type, title, message, duration = 1500) => {
    setToast({ open: true, type, title, message, duration });
  };
  const closeToast = () => setToast((t) => ({ ...t, open: false }));

  const toMsg = (err) => {
    const d = err?.response?.data?.detail ?? err?.message ?? err;
    if (typeof d === "string") return d;
    if (Array.isArray(d))
      return d.map((e) => e?.msg || JSON.stringify(e)).join("\n");
    try {
      return JSON.stringify(d);
    } catch {
      return "An unexpected error occurred.";
    }
  };

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        // NOTE: fixed leading slash
        const res = await axiosInstance.get("/categories", {
          params: { include_count: true },
        });
        setCategories(res.data || []);
      } catch (err) {
        showToast("error", "Load Failed", toMsg(err), null);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onCategoryAdded = (newCat) => {
    // Optimistic prepend; you can call refetch instead if you prefer
    setCategories((prev) => [newCat, ...prev]);
    showToast(
      "success",
      "Category Added",
      `“${newCat?.nom_categorie || "Category"}” was created successfully.`
    );
  };

  const filteredCategories = categories.filter((cat) =>
    (cat?.nom_categorie || "")
      .toLowerCase()
      .startsWith((searchTerm || "").toLowerCase())
  );

  return (
    <div className="flex h-screen">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <Header />

        <main className="p-6 overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-2xl font-bold">Categories</h1>
              <p className="text-gray-500">Browse documents by category</p>
            </div>

            {(role === "editor" || role === "admin") && (
              <button
                onClick={() => setShowModal(true)}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
              >
                + Add Category
              </button>
            )}
          </div>

          <AddCategoryModal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            onCategoryAdded={onCategoryAdded}
            showToast={showToast} // pass parent toast handler
          />

          <input
            type="text"
            placeholder="Search Category"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-1/3 border border-gray-300 rounded-md px-4 py-2 mb-6"
          />

          {loading ? (
            <p className="text-center text-gray-500 mt-8">Loading...</p>
          ) : filteredCategories.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 ">
              {filteredCategories.map((cat) => (
                <div
                  key={cat.id_categorie}
                  className="bg-white rounded-lg shadow-md border p-4 hover:shadow-2xl transition cursor-pointer hover:border-green-200"
                  onClick={() => navigate(`/categories/${cat.id_categorie}`)}
                >
                  <h2 className="text-lg font-semibold">{cat.nom_categorie}</h2>
                  <p className="text-sm text-gray-600">
                    {cat.description || "—"}
                  </p>

                  <p className="text-sm mt-2 text-blue-600 font-medium">
                    {cat.document_count ?? 0}{" "}
                    {(cat.document_count ?? 0) === 1 ? "document" : "documents"}
                  </p>

                  <p className="text-sm mt-2 text-blue-600 font-medium">
                    {cat.sub_categorie_count ?? 0}{" "}
                    {(cat.sub_categorie_count ?? 0) === 1
                      ? "subCategory"
                      : "subCategories"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 mt-8">
              No categories found.
            </p>
          )}
        </main>
      </div>

      {/* Top-right toast */}
      <ResponseModal
        open={toast.open}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        duration={toast.duration}
        onClose={closeToast}
        position="top-right"
      />
    </div>
  );
};

export default Categories;
