import React, { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import ResponseModal from "./ResponseModal";

const EditUserModal = ({ isOpen, onClose, userData, onSaveSuccess }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [posteId, setPosteId] = useState("");
  const [role, setRole] = useState("reader");
  const [postes, setPostes] = useState([]);
  const [showNewPoste, setShowNewPoste] = useState(false);
  const [newPosteName, setNewPosteName] = useState("");
  const [newPosteDescription, setNewPosteDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const [toast, setToast] = useState({
    open: false,
    type: "info",
    title: "",
    message: "",
    duration: 1500,
  });
  const closeToast = () => setToast((t) => ({ ...t, open: false }));

  useEffect(() => {
    if (userData && isOpen) {
      setName(userData.nom || "");
      setEmail(userData.email || "");
      setPosteId(userData.id_poste || "");
      setRole(userData.role || "reader");
      setShowNewPoste(false);
      setNewPosteName("");
      setNewPosteDescription("");
    }
  }, [userData, isOpen]);

  useEffect(() => {
    const fetchPostes = async () => {
      try {
        const res = await axiosInstance.get("/postes/");
        setPostes(res.data || []);
      } catch (e) {
        setToast({
          open: true,
          type: "error",
          title: "Load Failed",
          message: toMsg(e),
          duration: null,
        });
      }
    };
    if (isOpen) fetchPostes();
  }, [isOpen]);

  const handleSave = async () => {
    if (loading) return;

    if (!name.trim()) {
      setToast({
        open: true,
        type: "info",
        title: "Missing Name",
        message: "Please enter the user's name.",
        duration: 1000,
      });
      return;
    }
    if (!email.trim()) {
      setToast({
        open: true,
        type: "info",
        title: "Missing Email",
        message: "Please enter the user's email.",
        duration: 1000,
      });
      return;
    }

    try {
      setLoading(true);

      // Decide which poste to use
      let posteIdToUse = posteId;

      if (showNewPoste) {
        if (!newPosteName.trim()) {
          setToast({
            open: true,
            type: "info",
            title: "Missing Poste Name",
            message: "Please enter a name for the new poste.",
            duration: 1000,
          });
          setLoading(false);
          return;
        }

        // Adjust this endpoint/body to match your backend exactly
        const res = await axiosInstance.post("/postes/", {
          nom_poste: newPosteName.trim(),
          description_poste: newPosteDescription.trim(),
        });
        posteIdToUse = res.data?.poste_id;
      }

      // Use either id_utilisateur or id, whichever exists
      const userId = userData?.id_utilisateur ?? userData?.id;
      await axiosInstance.put(`/users/update/${userId}`, {
        nom: name.trim(),
        email: email.trim(),
        role,
        poste_id: posteIdToUse || null,
      });

      setToast({
        open: true,
        type: "success",
        title: "User Updated",
        message: "The user information has been saved successfully.",
        duration: 1500,
      });

      onSaveSuccess?.();
      onClose?.();
    } catch (err) {
      setToast({
        open: true,
        type: "error",
        title: "Update Failed",
        message: "update failed. try again", // <-- always a string now
        duration: null,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded p-6 w-full max-w-lg relative">
            <button
              type="button"
              onClick={onClose}
              className="absolute top-2 right-3 text-gray-500 hover:text-red-600"
              aria-label="Close"
              disabled={loading}
            >
              &times;
            </button>

            <h2 className="text-xl font-semibold mb-4">Edit User</h2>

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border px-3 py-2 rounded mb-3"
              placeholder="Name"
              disabled={loading}
            />

            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border px-3 py-2 rounded mb-3"
              placeholder="Email"
              disabled={loading}
            />

            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full border px-3 py-2 rounded mb-3"
              disabled={loading}
            >
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="reader">Reader</option>
            </select>

            {!showNewPoste ? (
              <div className="flex gap-2 mb-3">
                <select
                  value={posteId}
                  onChange={(e) => setPosteId(e.target.value)}
                  className="w-full border px-3 py-2 rounded"
                  disabled={loading}
                >
                  <option value="">Select Poste</option>
                  {postes.map((poste) => (
                    <option key={poste.poste_id} value={poste.poste_id}>
                      {poste.nom_poste}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowNewPoste(true)}
                  className="text-sm text-blue-600 hover:underline"
                  disabled={loading}
                >
                  Add New
                </button>
              </div>
            ) : (
              <div className="mb-3">
                <input
                  value={newPosteName}
                  onChange={(e) => setNewPosteName(e.target.value)}
                  placeholder="New Poste Name"
                  className="w-full border px-3 py-2 rounded mb-2"
                  disabled={loading}
                />
                <input
                  value={newPosteDescription}
                  onChange={(e) => setNewPosteDescription(e.target.value)}
                  placeholder="Poste Description"
                  className="w-full border px-3 py-2 rounded mb-2"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPoste(false)}
                  className="text-sm text-red-600 hover:underline"
                  disabled={loading}
                >
                  Cancel Add
                </button>
              </div>
            )}

            <div className="flex justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-100"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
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

export default EditUserModal;
