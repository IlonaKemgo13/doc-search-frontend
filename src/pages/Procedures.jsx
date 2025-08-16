// src/pages/Procedures.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import axiosInstance from "../utils/axiosInstance";
import AddProcedureModal from "../components/AddProcedureModal";
import ResponseModal from "../components/ResponseModal";

const Procedures = () => {
  const role = JSON.parse(localStorage.getItem("user"))?.role || "reader";
  const navigate = useNavigate();

  const [procedures, setProcedures] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");

  // toast state (uses ResponseModal)
  const [toast, setToast] = useState({
    open: false,
    type: "info", // success | error | info | warning | confirm
    title: "",
    message: "",
    duration: 1500,
    position: "top-right",
  });
  const showToast = (cfg) => setToast((t) => ({ ...t, open: true, ...cfg }));
  const closeToast = () => setToast((t) => ({ ...t, open: false }));

  const fetchProcedures = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/procedures/all");
      setProcedures(res.data || []);
    } catch (err) {
      console.error("Failed to fetch procedures", err);
      showToast({
        type: "error",
        title: "Load Failed",
        message: "Unable to load procedures.",
        duration: 1000,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProcedures();
    // eslint-disable-next-line
  }, []);

  const filtered = procedures.filter((p) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return p.name?.toLowerCase().includes(q);
  });

  // Turn plain URLs into clickable links
  const renderDescriptionWithLinks = (text) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.split(urlRegex).map((part, idx) => {
      if (urlRegex.test(part)) {
        return (
          <a
            key={idx}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline"
            onClick={(e) => e.stopPropagation()}
          >
            {part}
          </a>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />

        <main className="p-6 overflow-y-auto">
          {/* Top bar */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold">Procedures</h1>
              <p className="text-gray-600 text-sm">
                Browse and search all procedures
              </p>
            </div>

            {role === "admin" && (
              <button
                onClick={() => setShowModal(true)}
                className="bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2 rounded shadow"
              >
                Add Procedure
              </button>
            )}
          </div>

          {/* Search */}
          <div className="mb-6">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search procedures by name..."
              className="border border-gray-300 rounded px-3 py-2 w-full max-w-lg"
            />
          </div>

          {/* Content */}
          {loading ? (
            <div className="text-center text-gray-600">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center text-gray-500">
              No procedures found.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((p) => (
                <div
                  key={p.id_procedure}
                  onClick={() => navigate(`/procedures/${p.id_procedure}`)}
                  className="bg-white rounded-lg shadow-md border p-4 hover:shadow-2xl transition cursor-pointer hover:border-green-200"
                >
                  <h3 className="text-lg font-semibold">{p.name}</h3>
                  <p className="text-gray-600 mt-2 line-clamp-3">
                    {renderDescriptionWithLinks(p.description)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Add Procedure Modal */}
      <AddProcedureModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={() => {
          fetchProcedures();
          showToast({
            type: "success",
            title: "Saved",
            message: "Procedure added successfully.",
            duration: 2200,
          });
        }}
      />

      {/* Toast */}
      <ResponseModal
        open={toast.open}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        duration={toast.duration}
        position={toast.position}
        onClose={closeToast}
      />
    </div>
  );
};

export default Procedures;
