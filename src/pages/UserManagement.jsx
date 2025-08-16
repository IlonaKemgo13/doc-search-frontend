// src/pages/UserManagement.jsx
import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import axiosInstance from "../utils/axiosInstance";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import EditUserModal from "../components/EditUserModal";
import ResponseModal from "../components/ResponseModal";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [postes, setPostes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("name");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 10;
  const [showAddForm, setShowAddForm] = useState(false);
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePass, setMotDePass] = useState("");
  const [posteId, setPosteId] = useState("");
  const [role, setRole] = useState("reader");
  const [showAddPoste, setShowAddPoste] = useState(false);
  const [newPosteName, setNewPosteName] = useState("");
  const [newPosteDesc, setNewPosteDesc] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // unified toast/confirm (ResponseModal)
  const [toast, setToast] = useState({
    open: false,
    type: "info",
    title: "",
    message: "",
    duration: 1500,
    onConfirm: null,
    destructive: false,
  });
  const closeToast = () =>
    setToast((t) => ({
      ...t,
      open: false,
      onConfirm: null,
      destructive: false,
    }));

  const showSuccess = (message, title = "Success", duration = 1500) =>
    setToast({
      open: true,
      type: "success",
      title,
      message,
      duration,
      onConfirm: null,
    });
  const showError = (message, title = "Error") =>
    setToast({
      open: true,
      type: "error",
      title,
      message,
      duration: null,
      onConfirm: null,
    });
  const showInfo = (message, title = "Info", duration = 1500) =>
    setToast({
      open: true,
      type: "info",
      title,
      message,
      duration,
      onConfirm: null,
    });
  const showConfirm = ({
    message,
    title = "Confirm Deletion",
    onConfirm,
    destructive = true,
  }) =>
    setToast({
      open: true,
      type: "confirm",
      title,
      message,
      duration: null,
      onConfirm,
      destructive,
    });

  // data loaders
  useEffect(() => {
    fetchUsers();
    fetchPostes();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axiosInstance.get("/users/all");
      setUsers(res.data || []);
    } catch (err) {
      showError("Load Users Failed");
    }
  };

  const fetchPostes = async () => {
    try {
      const res = await axiosInstance.get("/postes/");
      setPostes(res.data || []);
    } catch (err) {
      showError("Load Postes Failed");
    }
  };

  // add user
  const resetAddUserForm = () => {
    setNom("");
    setEmail("");
    setMotDePass("");
    setPosteId("");
    setRole("reader");
    setShowAddPoste(false);
    setNewPosteName("");
    setNewPosteDesc("");
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!nom.trim() || !email.trim() || !motDePass.trim() || !posteId) {
      showInfo("Please fill out all fields before saving.", "Missing Fields");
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

      showSuccess("The user was created successfully.", "User Added");
      setShowAddForm(false);
      resetAddUserForm();
      fetchUsers();
    } catch (err) {
      showError("Add User Failed");
    } finally {
      setLoading(false);
    }
  };

  // add poste inline
  const handleAddPoste = async (e) => {
    e.preventDefault();
    if (!newPosteName.trim() || !newPosteDesc.trim()) {
      showInfo(
        "Please enter both a poste name and a description.",
        "Missing Fields"
      );
      return;
    }
    try {
      setLoading(true);
      const res = await axiosInstance.post("/postes/add", {
        nom_poste: newPosteName.trim(),
        description: newPosteDesc.trim(),
      });
      setPosteId(res.data?.poste_id);
      setShowAddPoste(false);
      setNewPosteName("");
      setNewPosteDesc("");
      fetchPostes();
      showSuccess(
        `“${res.data?.nom_poste || newPosteName}” was created successfully.`,
        "Poste Added",
        3000
      );
    } catch (err) {
      showError("Add Poste Failed");
    } finally {
      setLoading(false);
    }
  };

  // delete user (confirm via ResponseModal)
  const askDeleteUser = (id) => {
    showConfirm({
      message: "Are you sure you want to delete this user?",
      onConfirm: async () => {
        try {
          closeToast(); // close confirm first
          await axiosInstance.delete(`/users/delete/${id}`);
          showSuccess("The user was deleted successfully.", "User Deleted");
          fetchUsers();
        } catch (err) {
          showError("Delete Failed");
        }
      },
      destructive: true,
    });
  };

  // filtering & paging
  const filteredUsers = users.filter((u) => {
    const value = searchTerm.toLowerCase();
    switch (filterType) {
      case "name":
        return u.nom?.toLowerCase().startsWith(value);
      case "poste":
        return u.poste?.nom_poste?.toLowerCase().startsWith(value);
      case "role":
        return u.role?.toLowerCase().startsWith(value);
      default:
        return true;
    }
  });
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage) || 1;
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  // keep current page valid when filtering
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalPages]);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />

        <main className="p-6 overflow-y-auto">
          {/* Top Bar */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Gestion d’Utilisateur</h1>
            {!showAddForm && (
              <button
                onClick={() => setShowAddForm(true)}
                className=" bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 "
              >
                Add New User
              </button>
            )}
          </div>

          {/* Body */}
          <div>
            {/* Add User Form */}
            {showAddForm ? (
              <div className="flex justify-center">
                <form
                  onSubmit={handleAddUser}
                  className="max-w-xl w-full bg-white p-6 rounded shadow space-y-4"
                >
                  <input
                    type="text"
                    placeholder="User Name"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    className="w-full p-2 border rounded"
                    required
                    disabled={loading}
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-2 border rounded"
                    required
                    disabled={loading}
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={motDePass}
                    onChange={(e) => setMotDePass(e.target.value)}
                    className="w-full p-2 border rounded"
                    required
                    disabled={loading}
                  />
                  <select
                    value={posteId}
                    onChange={(e) => setPosteId(e.target.value)}
                    className="w-full p-2 border rounded"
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
                    <div className="bg-gray-100 p-3 rounded border">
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
                    className="w-full p-2 border rounded"
                    required
                    disabled={loading}
                  >
                    <option value="reader">Reader</option>
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>

                  <div className="flex justify-end gap-4">
                    <button
                      type="submit"
                      className={`text-white px-6 py-2 rounded ${
                        loading
                          ? "bg-green-300 cursor-not-allowed"
                          : "bg-green-500 hover:bg-green-600"
                      }`}
                      disabled={loading}
                    >
                      {loading ? "Saving..." : "Save"}
                    </button>
                    <button
                      type="button"
                      className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600"
                      onClick={() => {
                        setShowAddForm(false);
                        resetAddUserForm();
                      }}
                      disabled={loading}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <>
                {/* Filters */}
                <div className="flex gap-2 mb-4">
                  {/* Edit Modal is mounted here so it's reachable */}
                  <EditUserModal
                    isOpen={editModalOpen}
                    userData={selectedUser}
                    onClose={() => setEditModalOpen(false)}
                    onSaveSuccess={fetchUsers}
                  />

                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="border px-3 py-2 rounded"
                  >
                    <option value="name">Name</option>
                    <option value="poste">Poste</option>
                    <option value="role">Role</option>
                  </select>

                  <input
                    type="text"
                    placeholder={`Search by ${filterType}`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border px-3 py-2 rounded w-full"
                  />
                </div>

                {/* Table */}
                <table className="w-full border table-auto">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-2 text-left">Name</th>
                      <th className="p-2 text-left">Email</th>
                      <th className="p-2 text-left">Poste</th>
                      <th className="p-2 text-left">Role</th>
                      <th className="p-2 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentUsers.map((user) => (
                      <tr key={user.id_utilisateur} className="border-t">
                        <td className="p-2">{user.nom}</td>
                        <td className="p-2">{user.email}</td>
                        <td className="p-2">
                          {user.poste?.nom_poste || "N/A"}
                        </td>
                        <td className="p-2 capitalize">{user.role}</td>
                        <td className="p-2 flex gap-3">
                          <button
                            className="text-yellow-500"
                            title="edit users"
                            onClick={() => {
                              setSelectedUser(user);
                              setEditModalOpen(true);
                            }}
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="text-red-500"
                            title="delete users"
                            onClick={() => askDeleteUser(user.id_utilisateur)}
                          >
                            <FaTrashAlt />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Pagination */}
                <div className="flex justify-center mt-4 gap-2">
                  {Array.from({ length: totalPages }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`px-3 py-1 rounded ${
                        currentPage === i + 1 ? "text-white" : "bg-gray-200"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      {/* Top-right toast / confirm (reusable for users, docs, procedures) */}
      <ResponseModal
        open={toast.open}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        duration={toast.duration}
        onClose={closeToast}
        onConfirm={toast.onConfirm}
        destructive={toast.destructive}
        position="top-right"
      />
    </div>
  );
};

export default UserManagement;
