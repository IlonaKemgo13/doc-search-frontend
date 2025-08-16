import React, { useEffect, useState } from "react";
import Logo from "./elecit.webp";
import axios from "axios";
import ResponseModal from "../components/ResponseModal";

const Register = () => {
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

  // unified response modal state
  const [toast, setToast] = useState({
    open: false,
    type: "info", // "success" | "error" | "info" | "warning"
    title: "",
    message: "",
  });

  useEffect(() => {
    fetchPostes();
  }, []);

  const fetchPostes = () => {
    axios
      .get("http://127.0.0.1:8000/postes/")
      .then((res) => setPostes(res.data))
      .catch((err) => {
        console.error("Error fetching postes:", err);
        setToast({
          open: true,
          type: "error",
          title: "Load Failed",
          message: "Couldn't load postes. Please try again.",
        });
      });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await axios.post("http://127.0.0.1:8000/auth/register", {
        nom,
        email,
        mot_de_pass: motDePass,
        poste_id: posteId,
        role,
      });

      setToast({
        open: true,
        type: "success",
        title: "Registration Complete",
        message: "User has been registered successfully.",
      });

      // reset form
      setNom("");
      setEmail("");
      setMotDePass("");
      setPosteId("");
      setRole("reader");
    } catch (err) {
      console.error(err);
      setToast({
        open: true,
        type: "error",
        title: "Registration Failed",
        message:
          err?.response?.data?.detail ||
          "We couldn't complete the registration. Please check your inputs and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddPoste = async (e) => {
    e.preventDefault();
    if (!newPosteName.trim() || !newPosteDesc.trim()) {
      setToast({
        open: true,
        type: "info",
        title: "Missing fields",
        message: "Please provide both a name and a description.",
      });
      return;
    }
    try {
      const res = await axios.post("http://127.0.0.1:8000/postes/add", {
        nom_poste: newPosteName.trim(),
        description: newPosteDesc.trim(),
      });

      setToast({
        open: true,
        type: "success",
        title: "Poste Added",
        message: `“${
          res.data?.nom_poste || newPosteName
        }” was added successfully.`,
      });

      setPosteId(res.data.poste_id); // auto-select
      setShowAddPoste(false);
      setNewPosteName("");
      setNewPosteDesc("");
      fetchPostes();
    } catch (err) {
      console.error(err);
      setToast({
        open: true,
        type: "error",
        title: "Add Poste Failed",
        message:
          err?.response?.data?.detail ||
          "We couldn't add the poste. Please try again.",
      });
    }
  };

  const closeToast = () => setToast((t) => ({ ...t, open: false }));

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-200 px-4">
      <form
        onSubmit={handleRegister}
        className="max-w-md w-full space-y-6 text-center border rounded-xl px-4 bg-white shadow-md relative"
      >
        <div className="flex justify-start pt-2">
          <img src={Logo} alt="ElecIT Logo" className="h-8" />
        </div>

        <h2 className="text-3xl font-bold mb-6 text-center text-lime-600">
          Register
        </h2>

        <input
          type="text"
          placeholder="User Name"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          className="w-full mb-4 p-2 border rounded-xl"
          required
          disabled={loading}
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-4 p-2 border rounded-xl"
          required
          disabled={loading}
        />

        <input
          type="password"
          placeholder="Password"
          value={motDePass}
          onChange={(e) => setMotDePass(e.target.value)}
          className="w-full mb-4 p-2 border rounded-xl"
          minLength={4}
          required
          disabled={loading}
        />

        <div className="mb-4">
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
        </div>

        {showAddPoste && (
          <div className="mb-4 bg-gray-100 p-3 rounded-xl border text-left">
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
              type="button"
              className={`text-white py-1 px-3 rounded-xl ${
                loading
                  ? "bg-lime-300 cursor-not-allowed"
                  : "bg-lime-600 hover:bg-lime-500"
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

        <button
          type="submit"
          className={`w-full text-white font-semibold py-2 rounded-xl ${
            loading
              ? "bg-lime-300 cursor-not-allowed"
              : "bg-lime-600 hover:bg-lime-500"
          }`}
          disabled={loading}
        >
          {loading ? "Registering..." : "Register"}
        </button>

        <p className="text-center text-sm mt-4">
          Already have an account?{" "}
          <a href="/" className="text-blue-500 underline">
            Log In
          </a>
        </p>

        <footer className="text-center text-xs p-4 text-gray-500">
          © 2025 ElecIT Engineering
        </footer>
      </form>

      {/* Top-right toast/modal */}
      <ResponseModal
        open={toast.open}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        onClose={closeToast}
        duration={3000}
        position="top-right"
      />
    </div>
  );
};

export default Register;
