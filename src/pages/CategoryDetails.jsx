import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { FaDownload, FaEdit, FaTrashAlt, FaArrowLeft } from "react-icons/fa";
import { MdPreview } from "react-icons/md";
import AddSubcategoryModal from "../components/AddSubCategoryModal";
import UploadDocumentModal from "../components/UploadDocumentModal";
import EditDocumentModal from "../components/EditDocumentModal";
import ResponseModal from "../components/ResponseModal";

const CategoryDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [subcategories, setSubCategories] = useState([]);
  const [showSubModal, setShowSubModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [filterType, setFilterType] = useState("title");
  const [filterValue, setFilterValue] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const role = JSON.parse(localStorage.getItem("user"))?.role || "reader";

  // ---------- Toast / Confirm ----------
  const [toast, setToast] = useState({
    open: false,
    type: "info", // success | error | info | warning | confirm
    title: "",
    message: "",
    duration: 1500,
    position: "top-right",
    confirmText: "Delete",
    cancelText: "Cancel",
    onConfirm: null,
  });
  const showToast = (cfg) => setToast((t) => ({ ...t, open: true, ...cfg }));
  const closeToast = () =>
    setToast((t) => ({ ...t, open: false, onConfirm: null }));

  const fetchCategoryDocuments = async () => {
    try {
      let res;
      if (filterType === "tag" && filterValue.trim() !== "") {
        res = await axiosInstance.get(
          `/documents/search_by_tag_in_category?tag=${encodeURIComponent(
            filterValue
          )}&id_categorie=${id}`
        );
        setDocuments(res.data || []);
      } else {
        res = await axiosInstance.get(`/categories/${id}/documents`);
        setDocuments(res.data || []);
      }

      const subs = await axiosInstance.get(`/categories/${id}/subcategories`);
      setSubCategories(subs.data || []);

      const allCategories = await axiosInstance.get("/categories", {
        params: { include_count: false },
      });
      const found = (allCategories.data || []).find(
        (cat) => cat.id_categorie === parseInt(id, 10)
      );
      setCategoryName(found?.nom_categorie || "Unknown Category");
    } catch (err) {
      console.error("Error fetching data", err);
      showToast({
        type: "error",
        title: "Load Failed",
        message: "Failed to load category data.",
        duration: 1000,
      });
    }
  };

  useEffect(() => {
    fetchCategoryDocuments();
    // eslint-disable-next-line
  }, [id, filterType, filterValue]);

  const filteredDocs = documents.filter((doc) => {
    const val = filterValue.toLowerCase();
    switch (filterType) {
      case "title":
        return (doc.titre || "").toLowerCase().startsWith(val);
      case "uploaded_by":
        return (doc.uploaded_by || "").toLowerCase().startsWith(val);
      case "date":
        return new Date(doc.date)
          .toLocaleDateString()
          .toLowerCase()
          .startsWith(val);
      default:
        return true;
    }
  });

  // ---------- Delete flow with confirm toast ----------
  const confirmDelete = (documentId) => {
    showToast({
      type: "confirm",
      title: "Delete Document?",
      message: "Are you sure you want to delete this document?",
      duration: null, // wait for user to choose
      confirmText: "Delete",
      cancelText: "Cancel",
      onConfirm: () => handleDelete(documentId),
    });
  };

  const handleDelete = async (documentId) => {
    closeToast(); // close the confirm first
    try {
      const res = await axiosInstance.delete(`/documents/delete/${documentId}`);
      const ok = res?.data?.ok || /deleted/i.test(res?.data?.message || "");
      if (!ok) throw new Error("Server did not confirm deletion");

      // Optimistic UI: remove from current list
      setDocuments((prev) => prev.filter((d) => d.id !== documentId));

      // Re-fetch to be safe
      await fetchCategoryDocuments();

      showToast({
        type: "success",
        title: "Deleted",
        message: "Document deleted successfully.",
      });
    } catch (error) {
      console.error("Delete failed", error);
      showToast({
        type: "error",
        title: "Delete Failed",
        message: "Could not delete the document.",
        duration: 1000,
      });
      // optional resync
      await fetchCategoryDocuments();
    }
  };

  const handleDownload = async (e, doc) => {
    e.stopPropagation();
    try {
      const res = await axiosInstance.get(`/documents/download/${doc.id}`, {
        responseType: "blob",
      });
      const dispo = res.headers["content-disposition"];
      let filename = `${doc.titre}${
        doc.chemin_fichier
          ? doc.chemin_fichier.substring(doc.chemin_fichier.lastIndexOf("."))
          : ""
      }`;
      if (dispo) {
        const match = dispo.match(/filename="(.+)"/);
        if (match && match[1]) filename = match[1];
      }
      const blob = new Blob([res.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed", err);
      showToast({
        type: "error",
        title: "Download Failed",
        message: "Could not download file.",
        duration: 2000,
      });
    }
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-6 overflow-y-auto">
          {/* Header + Add Subcategory */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold">
                Documents in:{" "}
                <span className="text-green-600">{categoryName}</span>
              </h1>
            </div>
            <div className="flex items-center gap-2">
              {(role === "editor" || role === "admin") && (
                <button
                  onClick={() => setShowSubModal(true)}
                  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 text-sm"
                >
                  + Add Subcategory
                </button>
              )}
              <button
                onClick={() => navigate("/categories")}
                className="text-blue-600 hover:underline"
              >
                <FaArrowLeft className="inline mr-1" /> Back to categories
              </button>
            </div>
          </div>

          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm mb-4"
          >
            + Upload Document
          </button>

          <div className="flex gap-2 mb-4">
            <EditDocumentModal
              isOpen={editModalOpen}
              documentData={selectedDocument}
              onClose={() => setEditModalOpen(false)}
              onSaveSuccess={fetchCategoryDocuments}
            />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-gray-300 rounded px-2 py-2"
            >
              <option value="title">Title</option>
              <option value="uploaded_by">Uploaded By</option>
              <option value="date">Date</option>
              <option value="tag">Tag</option>
            </select>
            <input
              type="text"
              placeholder={`Search by ${filterType}`}
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 w-1/3"
            />
          </div>

          {/* Subcategories */}
          {subcategories.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Subcategories</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {subcategories.map((sub) => (
                  <div
                    key={sub.id_categorie}
                    className="bg-white p-4 shadow-md border rounded cursor-pointer hover:shadow-lg hover:border-green-300 transition"
                    onClick={() => navigate(`/categories/${sub.id_categorie}`)}
                  >
                    <h3 className="text-lg font-bold">{sub.nom_categorie}</h3>
                    <p className="text-gray-600">{sub.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Documents table */}
          {filteredDocs.length > 0 ? (
            <table className="w-full table-auto border">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="p-2">Title</th>
                  <th className="p-2">Size</th>
                  <th className="p-2">Uploaded By</th>
                  <th className="p-2">Date</th>
                  <th className="p-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocs.map((doc) => (
                  <tr
                    key={doc.id}
                    onClick={() => navigate(`/documents/${doc.id}`)}
                    className="border-t cursor-pointer hover:bg-gray-50 transition"
                  >
                    <td className="p-2">{doc.titre}</td>
                    <td className="p-2">{doc.size_kb} KB</td>
                    <td className="p-2">{doc.uploaded_by}</td>
                    <td className="p-2">
                      {new Date(doc.date).toLocaleDateString()}
                    </td>
                    <td className="p-2 flex gap-2">
                      <a
                        href={`http://127.0.0.1:8000/${doc.chemin_fichier}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="view"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MdPreview className="text-blue-500 hover:text-blue-700" />
                      </a>

                      <button
                        title="Download"
                        onClick={(e) => handleDownload(e, doc)}
                        className="text-green-600 hover:text-green-800"
                      >
                        <FaDownload />
                      </button>

                      {(role === "editor" || role === "admin") && (
                        <button
                          title="edit"
                          className="text-yellow-600 hover:underline"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDocument(doc);
                            setEditModalOpen(true);
                          }}
                        >
                          <FaEdit className="text-yellow-500 hover:text-yellow-700" />
                        </button>
                      )}

                      {role === "admin" && (
                        <button
                          title="delete"
                          className="text-red-600 hover:underline"
                          onClick={(e) => {
                            e.stopPropagation();
                            confirmDelete(doc.id);
                          }}
                        >
                          <FaTrashAlt className="text-red-500 hover:text-red-700" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-center text-gray-500 mt-8">
              No documents found in this category.
            </p>
          )}

          <AddSubcategoryModal
            isOpen={showSubModal}
            onClose={() => setShowSubModal(false)}
            parentId={parseInt(id, 10)}
            onSubcategoryAdded={(newSub) =>
              setSubCategories((prev) => [newSub, ...prev])
            }
          />

          <UploadDocumentModal
            isOpen={showUploadModal}
            onClose={() => setShowUploadModal(false)}
            categoryId={parseInt(id, 10)}
            onUploadSuccess={fetchCategoryDocuments}
          />
        </main>
      </div>

      {/* Toast / Confirm */}
      <ResponseModal
        open={toast.open}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        duration={toast.duration}
        onClose={closeToast}
        position={toast.position}
        confirmText={toast.confirmText}
        cancelText={toast.cancelText}
        onConfirm={toast.onConfirm}
      />
    </div>
  );
};

export default CategoryDetails;
