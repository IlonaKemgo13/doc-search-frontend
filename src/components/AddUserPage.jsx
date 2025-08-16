import React, { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import { useNavigate } from "react-router-dom";
import ResponseModal from "../components/ResponseModal";

const AddUser = () => {
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePass, setMotDePass] = useState("");
  const [posteId, setPosteId] = useState("");
  const [role, setRole] = useState("reader");
  const [postes, setPostes] = useState([]);
  const [showAddPoste, setShowAddPoste] = useState(false);
  const [newPosteName, setNewPosteName] = useState("");
  const [newPosteDesc, setNewPosteDesc] = useState("");
  const [loading, setLoading] = useState(false);

  // toast (same style as your Register page)
  const [toast, setToast] = useState({
    open: false,
    type: "info",
    title: "",
    message: "",
    duration: 1500,
  });
  const closeToast = () => setToast((t) => ({ ...t, open: false }));

  const navigate = useNavigate();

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

  useEffect(() => {
    fetchPostes();
  }, []);

  const fetchPostes = () => {
    axiosInstance
      .get("/postes/")
      .then((res) => setPostes(res.data || []))
      .catch((err) =>
        setToast({
          open: true,
          type: "error",
          title: "Load Failed",
          message: toMsg(err),
          duration: null,
        })
      );
  };

  const handleAddPoste = async (e) => {
    e.preventDefault();
    if (!newPosteName.trim() || !newPosteDesc.trim()) {
      setToast({
        open: true,
        type: "info",
        title: "Missing fields",
        message: "Please enter both a poste name and a description.",
        duration: 1000,
      });
      return;
    }
    try {
      setLoading(true);
      const res = await axiosInstance.post("/postes/add", {
        nom_poste: newPosteName.trim(),
        description: newPosteDesc.trim(),
      });
      setPosteId(res.data.poste_id);
      setShowAddPoste(false);
      setNewPosteName("");
      setNewPosteDesc("");
      fetchPostes();
      setToast({
        open: true,
        type: "success",
        title: "Poste Added",
        message: `“${
          res.data?.nom_poste || newPosteName
        }” was created successfully.`,
        duration: 1000,
      });
    } catch (err) {
      setToast({
        open: true,
        type: "error",
        title: "Add Poste Failed",
        message: toMsg(err),
        duration: null,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!nom.trim() || !email.trim() || !motDePass.trim() || !posteId) {
      setToast({
        open: true,
        type: "info",
        title: "Missing fields",
        message: "Please fill out all fields before saving.",
        duration: 1000,
      });
      return;
    }

    try {
      setLoading(true);
      await axiosInstance.post("/auth/register", {
        nom: nom.trim(),
        email: email.trim(),
        mot_de_pass: motDePass.trim(),
        poste_id: posteId,
        role,
      });

      // 1) Show success toast
      const DURATION = 1500;
      setToast({
        open: true,
        type: "success",
        title: "User Added",
        message: "The user was created successfully.",
        duration: DURATION,
      });

      // 2) Navigate AFTER the toast finishes
      setTimeout(() => {
        navigate("/auth/user-management");
      }, DURATION);
    } catch (err) {
      setToast({
        open: true,
        type: "error",
        title: "Add User Failed",
        message: toMsg(err),
        duration: null, // stays until user closes
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-gray-200 px-4">
        <form
          onSubmit={handleAddUser}
          className="max-w-md w-full space-y-6 text-center border rounded-xl px-4 bg-white shadow-md"
        >
          <h2 className="text-3xl font-bold mb-6 text-lime-600">
            Add New User
          </h2>

          <input
            type="text"
            placeholder="User Name"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            className="w-full p-2 border rounded-xl"
            required
            disabled={loading}
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border rounded-xl"
            required
            disabled={loading}
          />
          <input
            type="password"
            placeholder="Password"
            value={motDePass}
            onChange={(e) => setMotDePass(e.target.value)}
            className="w-full p-2 border rounded-xl"
            required
            disabled={loading}
          />

          <select
            value={posteId}
            onChange={(e) => setPosteId(e.target.value)}
            className="w-full p-2 border rounded-xl"
            required
            disabled={loading}
          >
            <option value="">-- Select Poste --</option>
            {postes.map((poste) => (
              <option key={poste.poste_id} value={poste.poste_id}>
                {poste.nom_poste}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="text-sm text-blue-500 mt-1 underline"
            onClick={() => setShowAddPoste((s) => !s)}
            disabled={loading}
          >
            {showAddPoste ? "Cancel" : "Add New Poste"}
          </button>

          {showAddPoste && (
            <div className="mt-3 bg-gray-100 p-3 rounded-xl border text-left">
              <input
                type="text"
                placeholder="New Poste Name"
                value={newPosteName}
                onChange={(e) => setNewPosteName(e.target.value)}
                className="w-full mb-2 p-2 border rounded"
                required
                disabled={loading}
              />
              <input
                type="text"
                placeholder="Description"
                value={newPosteDesc}
                onChange={(e) => setNewPosteDesc(e.target.value)}
                className="w-full mb-2 p-2 border rounded"
                required
                disabled={loading}
              />
              <button
                onClick={handleAddPoste}
                className={`text-white py-1 px-3 rounded ${
                  loading
                    ? "bg-green-300 cursor-not-allowed"
                    : "bg-green-500 hover:bg-green-600"
                }`}
                disabled={loading}
              >
                Save Poste
              </button>
            </div>
          )}

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
            className="w-full border p-2 rounded"
            disabled={loading}
          >
            <option value="reader">Reader</option>
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>

          <div className="flex gap-3 mt-4 justify-center">
            <button
              type="submit"
              className={`text-white font-semibold py-2 px-6 rounded-xl ${
                loading
                  ? "bg-lime-300 cursor-not-allowed"
                  : "bg-lime-600 hover:bg-lime-400"
              }`}
              disabled={loading}
            >
              {loading ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/users/all")}
              className="bg-red-500 hover:bg-red-600 text-white py-2 px-6 rounded-xl"
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      {/* Top-right toast, always mounted */}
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

export default AddUser;
