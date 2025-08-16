import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import axiosInstance from "../utils/axiosInstance";
import UploadModal from "../components/UploadModal";
import EditDocumentModal from "../components/EditDocumentModal";
import ResponseModal from "../components/ResponseModal";
import { FaDownload, FaEdit, FaTrashAlt } from "react-icons/fa";
import { MdPreview } from "react-icons/md";
import { useNavigate } from "react-router-dom";

const Documents = () => {
  const role = JSON.parse(localStorage.getItem("user"))?.role || "reader";
  const [documents, setDocuments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [filterType, setFilterType] = useState("title");
  const [filterValue, setFilterValue] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);

  const navigate = useNavigate();

  // ---------- Toast / Confirm ----------
  const [toast, setToast] = useState({
    open: false,
    type: "info", // "success" | "error" | "info" | "warning" | "confirm"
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

  const fetchDocuments = async () => {
    try {
      let res;
      if (filterType === "tag" && filterValue.trim() !== "") {
        res = await axiosInstance.get(
          `/documents/search_by_tag?tag=${encodeURIComponent(filterValue)}`
        );
      } else {
        res = await axiosInstance.get("/documents/all");
      }
      setDocuments(res.data || []);
    } catch (err) {
      console.error("Failed to fetch documents", err);
      showToast({
        type: "error",
        title: "Load Failed",
        message: "Could not load documents.",
        duration: 1000,
      });
    }
  };

  // Confirm flow for delete
  const confirmDelete = (documentId) => {
    showToast({
      type: "confirm",
      title: "Delete Document?",
      message: "Are you sure you want to delete this document?",
      duration: null, // wait for user click
      confirmText: "Delete",
      cancelText: "Cancel",
      onConfirm: () => handleDelete(documentId),
    });
  };

  const handleDelete = async (documentId) => {
    closeToast(); // close confirm first
    try {
      const res = await axiosInstance.delete(`/documents/delete/${documentId}`);
      const ok = res?.data?.ok || /deleted/i.test(res?.data?.message || "");
      if (!ok) throw new Error("Server did not confirm deletion");

      // Optimistic remove
      setDocuments((prev) => prev.filter((d) => d.id !== documentId));

      // Safety refresh
      await fetchDocuments();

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
      await fetchDocuments();
    }
  };

  const handleDownload = async (e, doc) => {
    e.stopPropagation();
    try {
      const res = await axiosInstance.get(`/documents/download/${doc.id}`, {
        responseType: "blob",
      });

      // Extract filename from header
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
      const a = window.document.createElement("a");
      a.href = url;
      a.download = filename;
      window.document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed", err);
      showToast({
        type: "error",
        title: "Download Failed",
        message: "We couldn't download the file.",
        duration: 1000,
      });
    }
  };

  useEffect(() => {
    fetchDocuments();
    // eslint-disable-next-line
  }, [filterType, filterValue]);

  const filteredDocs = documents.filter((doc) => {
    const val = filterValue.toLowerCase();
    switch (filterType) {
      case "title":
        return (doc.titre || "").toLowerCase().startsWith(val);
      case "category":
        return (doc.category || "").toLowerCase().startsWith(val);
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

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />

        <main className="p-6 overflow-y-auto">
          {/* Top Section */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold">All Documents</h1>
              <p className="text-gray-600 text-sm">
                View and manage all uploaded documents
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2 rounded shadow"
            >
              Upload Document
            </button>

            <UploadModal
              isOpen={showModal}
              onClose={() => setShowModal(false)}
              onUploadSuccess={() => {
                fetchDocuments();
                showToast({
                  type: "success",
                  title: "Upload Complete",
                  message: "Your document was uploaded successfully.",
                });
              }}
            />
          </div>

          <div className="flex gap-2 mb-4 mt-4">
            <EditDocumentModal
              isOpen={editModalOpen}
              documentData={selectedDocument}
              onClose={() => setEditModalOpen(false)}
              onSaveSuccess={() => {
                fetchDocuments();
                showToast({
                  type: "success",
                  title: "Updated",
                  message: "Document updated successfully.",
                });
              }}
            />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-gray-300 rounded px-2 py-2"
            >
              <option value="title">Title</option>
              <option value="category">Category</option>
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

          {/* Table */}
          <table className="w-full table-auto border">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-2">Title</th>
                <th className="p-2">Category</th>
                <th className="p-2">Size</th>
                <th className="p-2">Uploaded By</th>
                <th className="p-2">Date</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.length > 0 ? (
                filteredDocs.map((doc) => (
                  <tr
                    key={doc.id}
                    onClick={() => navigate(`/documents/${doc.id}`)}
                    className="border-t cursor-pointer hover:bg-gray-50 transition"
                  >
                    <td className="p-2">{doc.titre}</td>
                    <td className="p-2">{doc.category}</td>
                    <td className="p-2">{doc.size_kb} KB</td>
                    <td className="p-2">{doc.uploaded_by}</td>
                    <td className="p-2">
                      {new Date(doc.date).toLocaleDateString()}
                    </td>
                    <td className="p-2 space-x-3 flex items-center">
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
                          title="Edit"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDocument(doc);
                            setEditModalOpen(true);
                          }}
                          className="text-yellow-600 hover:text-yellow-800"
                        >
                          <FaEdit />
                        </button>
                      )}

                      {role === "admin" && (
                        <button
                          title="Delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            confirmDelete(doc.id);
                          }}
                          className="text-red-600 hover:text-red-800"
                        >
                          <FaTrashAlt />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center text-gray-500 p-4">
                    No documents found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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

export default Documents;
