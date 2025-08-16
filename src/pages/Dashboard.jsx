import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import StatCard from "../components/StatCard";
import { HiDocumentText } from "react-icons/hi";
import { FiFolder } from "react-icons/fi";
import { FaUser, FaTags, FaDownload, FaEdit, FaTrashAlt } from "react-icons/fa";
import { FiUpload } from "react-icons/fi";
import { MdPreview } from "react-icons/md";
import { GiChecklist } from "react-icons/gi";
import EditDocumentModal from "../components/EditDocumentModal";
import UploadModal from "../components/UploadModal";
import ResponseModal from "../components/ResponseModal";
import axiosInstance from "../utils/axiosInstance";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const [stats, setStats] = useState({
    documents: 0,
    categories: 0,
    procedures: 0,
    users: 0,
    tags: 0,
  });

  const [showModal, setShowModal] = useState(false);
  const [recentDocuments, setRecentDocuments] = useState([]);
  const [filterType, setFilterType] = useState("title");
  const [filterValue, setFilterValue] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);

  const role = JSON.parse(localStorage.getItem("user"))?.role || "reader";
  const navigate = useNavigate();

  // ---------- Toast / Confirm ----------
  const [toast, setToast] = useState({
    open: false,
    type: "info", // "success" | "error" | "info" | "warning" | "confirm"
    title: "",
    message: "",
    duration: 1500,
    position: "top-right",
    confirmText: "Yes",
    cancelText: "No",
    onConfirm: null,
  });
  const showToast = (cfg) => setToast((t) => ({ ...t, open: true, ...cfg }));
  const closeToast = () =>
    setToast((t) => ({ ...t, open: false, onConfirm: null }));

  // ---------- Helpers ----------
  const getDocId = (d) => d?.id_document ?? d?.id ?? d?.idDocument;

  const fetchStats = async () => {
    try {
      const res = await axiosInstance.get("/dashboard/stats");
      setStats(res.data);
    } catch (err) {
      console.error("Failed to load dashboard stats", err);
      showToast({
        type: "error",
        title: "Load Failed",
        message: "Could not load stats.",
        duration: 1000,
      });
    }
  };

  const fetchRecentDocuments = async () => {
    try {
      let res;
      if (filterType === "tag" && filterValue.trim() !== "") {
        res = await axiosInstance.get(
          `/documents/search_by_tag?tag=${encodeURIComponent(filterValue)}`
        );
      } else {
        res = await axiosInstance.get("/documents/recent");
      }
      setRecentDocuments(res.data || []);
    } catch (err) {
      console.error("Failed to fetch recent documents", err);
      showToast({
        type: "error",
        title: "Load Failed",
        message: "Could not load recent documents.",
        duration: 1000,
      });
    }
  };

  const confirmDelete = (documentId) => {
    showToast({
      type: "confirm",
      title: "Delete Document?",
      message: "Are you sure you want to delete this document?",
      duration: null, // wait for user action
      confirmText: "Delete",
      cancelText: "Cancel",
      onConfirm: () => handleDelete(documentId),
    });
  };

  const handleDelete = async (documentId) => {
    closeToast(); // close confirm
    try {
      const res = await axiosInstance.delete(`/documents/delete/${documentId}`);
      const ok = res?.data?.ok || /deleted/i.test(res?.data?.message || "");
      if (!ok) throw new Error("Server did not confirm deletion");

      // instant UI update
      setRecentDocuments((prev) =>
        prev.filter((d) => getDocId(d) !== documentId)
      );

      // refresh
      await fetchStats();
      await fetchRecentDocuments();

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
      await fetchRecentDocuments();
      await fetchStats();
    }
  };

  const handleUploadSuccess = async () => {
    await fetchStats();
    await fetchRecentDocuments();
    setShowModal(false);
    showToast({
      type: "success",
      title: "Upload Complete",
      message: "Your document was uploaded successfully.",
    });
  };

  const handleDownload = async (e, doc) => {
    e.stopPropagation();
    try {
      const id = getDocId(doc);
      const res = await axiosInstance.get(`/documents/download/${id}`, {
        responseType: "blob",
      });

      // Extract filename
      const dispo = res.headers["content-disposition"];
      let filename = `${doc.titre || "document"}${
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

  // ---- Effects ----
  useEffect(() => {
    fetchStats();
    fetchRecentDocuments();
    // eslint-disable-next-line
  }, [filterType, filterValue]);

  // ---- Filtering ----
  const filteredDocuments = recentDocuments.filter((doc) => {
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

        <main className="p-6 flex flex-col gap-6 overflow-y-auto">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold">Document Management</h1>
              <p className="text-gray-600 text-sm">
                Manage and organise your documents efficiently
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2 rounded shadow flex items-center gap-2"
            >
              <FiUpload className="text-white" />
              Upload Documents
            </button>

            <UploadModal
              isOpen={showModal}
              onClose={() => setShowModal(false)}
              onUploadSuccess={handleUploadSuccess}
            />
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6">
            <StatCard
              icon={<HiDocumentText />}
              label="Total Documents"
              value={stats.documents}
            />
            <StatCard
              icon={<FiFolder />}
              label="Total Categories"
              value={stats.categories}
            />
            <StatCard
              icon={<GiChecklist />}
              label="Procedures"
              value={stats.procedures}
            />
            {role === "admin" && (
              <StatCard
                icon={<FaUser />}
                label="Total Users"
                value={stats.users}
              />
            )}
            {role === "admin" && (
              <StatCard
                icon={<FaTags />}
                label="Total Tags"
                value={stats.tags}
              />
            )}
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-4 mt-12">
            <EditDocumentModal
              isOpen={editModalOpen}
              documentData={selectedDocument}
              onClose={() => setEditModalOpen(false)}
              onSaveSuccess={fetchRecentDocuments}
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

          {/* Recent Documents */}
          <div className="mt-8">
            <h2 className="text-lg font-semibold mb-3">Recent Documents</h2>
            <table className="w-full table-auto">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="p-2">Document</th>
                  <th className="p-2">Category</th>
                  <th className="p-2">Size</th>
                  <th className="p-2">Uploaded by</th>
                  <th className="p-2">Date</th>
                  <th className="p-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocuments.length > 0 ? (
                  filteredDocuments.map((doc) => (
                    <tr
                      key={getDocId(doc)}
                      onClick={() => navigate(`/documents/${getDocId(doc)}`)}
                      className="border-t cursor-pointer hover:bg-gray-50 transition"
                    >
                      <td className="p-2">{doc.titre}</td>
                      <td className="p-2">{doc.category}</td>
                      <td className="p-2">{doc.size_kb} KB</td>
                      <td className="p-2">{doc.uploaded_by}</td>
                      <td className="p-2">
                        {new Date(doc.date).toLocaleDateString()}
                      </td>
                      <td className="p-2 flex gap-2 items-center">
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
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownload(e, doc);
                          }}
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
                              confirmDelete(getDocId(doc));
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
                    <td className="p-4 text-center text-gray-500" colSpan="6">
                      No documents found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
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

export default Dashboard;
