import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import axiosInstance from "../utils/axiosInstance";
import ActivityLogs from "../components/ActivityLogs";
import ResponseModal from "../components/ResponseModal";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const Settings = () => {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("profile");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // password visibility toggles
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);

  // toast
  const [toast, setToast] = useState({
    open: false,
    type: "info", // success | error | info | warning | confirm
    title: "",
    message: "",
    duration: 1500,
  });
  const showToast = (type, title, message, duration = 1500) =>
    setToast({ open: true, type, title, message, duration });
  const closeToast = () => setToast((t) => ({ ...t, open: false }));

  const role = JSON.parse(localStorage.getItem("user"))?.role || "reader";

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axiosInstance.get("/auth/me");
        setUser(res.data);
      } catch (err) {
        console.error("Failed to load user info", err);
        showToast("error", "Load Failed", "Unable to load your profile.", null);
      }
    };
    fetchUser();
  }, []);

  const handleChangePassword = async () => {
    if (!oldPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      showToast("info", "Missing Fields", "Fill all password fields.", 1000);
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast(
        "warning",
        "Mismatch",
        "New password and confirmation do not match.",
        1000
      );
      return;
    }

    try {
      setLoading(true);
      await axiosInstance.post("/users/change_password", {
        old_password: oldPassword,
        new_password: newPassword,
      });
      showToast("success", "Updated", "Password updated successfully!");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowOld(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch (err) {
      console.error(err);
      const msg =
        err?.response?.data?.detail ||
        "Failed to update password. Please try again.";
      showToast("error", "Update Failed", msg, null);
    } finally {
      setLoading(false);
    }
  };

  const safeName = user?.name || user?.nom || "";
  const safeEmail = user?.email || "";
  const safeRole = user?.role || role;

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-6 overflow-y-auto">
          <h1 className="text-2xl font-semibold mb-6">Settings</h1>
          <div className="flex flex-row gap-16">
            {/* Left tabs */}
            <div className="flex flex-col gap-4 mt-4 mb-6">
              <button
                onClick={() => setView("profile")}
                className={`px-4 py-2 rounded w-full text-start ${
                  view === "profile"
                    ? "bg-green-500 text-white"
                    : "bg-white text-gray-700"
                }`}
              >
                Profile
              </button>
              <button
                onClick={() => setView("password")}
                className={`px-4 py-2 rounded w-full text-start ${
                  view === "password"
                    ? "bg-green-500 text-white"
                    : "bg-white text-gray-700"
                }`}
              >
                Change Password
              </button>
              {role === "admin" && (
                <button
                  onClick={() => setView("activity")}
                  className={`tab-button px-4 py-2 rounded w-full text-start ${
                    view === "activity"
                      ? "bg-green-500 text-white"
                      : "bg-white text-gray-700"
                  }`}
                >
                  Activité
                </button>
              )}
            </div>

            {/* Right pane */}
            <div
              className={`border border-gray-300 rounded-xl p-10 ${
                view === "activity" ? "w-full" : "w-1/2"
              } `}
            >
              {view === "profile" && user && (
                <div className="space-y-4">
                  <h2 className="text-2xl text-gray-600 mb-10">Profile</h2>
                  <div>
                    <label className="block font-medium">Username</label>
                    <input
                      type="text"
                      value={safeName}
                      disabled
                      className="border rounded px-3 py-2 w-full bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block font-medium">Email</label>
                    <input
                      type="email"
                      value={safeEmail}
                      disabled
                      className="border rounded px-3 py-2 w-full bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block font-medium">Role</label>
                    <input
                      type="text"
                      value={safeRole}
                      disabled
                      className="border rounded px-3 py-2 w-full bg-gray-100"
                    />
                  </div>
                </div>
              )}

              {view === "password" && (
                <div className="space-y-4 max-w-md">
                  {/* keep username & email visible */}
                  <div>
                    <label className="block font-medium">Username</label>
                    <input
                      type="text"
                      value={safeName}
                      disabled
                      className="border rounded px-3 py-2 w-full bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block font-medium">Email</label>
                    <input
                      type="email"
                      value={safeEmail}
                      disabled
                      className="border rounded px-3 py-2 w-full bg-gray-100"
                    />
                  </div>

                  {/* Old password */}
                  <div>
                    <label className="block font-medium">Old Password</label>
                    <div className="relative">
                      <input
                        type={showOld ? "text" : "password"}
                        placeholder="Enter your old password"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                        className="border rounded px-3 py-2 w-full pr-10"
                        disabled={loading}
                      />
                      {oldPassword && (
                        <button
                          type="button"
                          className="absolute right-3 top-2.5 text-gray-500"
                          onClick={() => setShowOld(!showOld)}
                          aria-label={
                            showOld ? "Hide password" : "Show password"
                          }
                        >
                          {showOld ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* New password */}
                  <div>
                    <label className="block font-medium">New Password</label>
                    <div className="relative">
                      <input
                        type={showNew ? "text" : "password"}
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="border rounded px-3 py-2 w-full pr-10"
                        disabled={loading}
                      />
                      {newPassword && (
                        <button
                          type="button"
                          className="absolute right-3 top-2.5 text-gray-500"
                          onClick={() => setShowNew(!showNew)}
                          aria-label={
                            showNew ? "Hide password" : "Show password"
                          }
                        >
                          {showNew ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Confirm password */}
                  <div>
                    <label className="block font-medium">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirm ? "text" : "password"}
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="border rounded px-3 py-2 w-full pr-10"
                        disabled={loading}
                      />
                      {confirmPassword && (
                        <button
                          type="button"
                          className="absolute right-3 top-2.5 text-gray-500"
                          onClick={() => setShowConfirm(!showConfirm)}
                          aria-label={
                            showConfirm ? "Hide password" : "Show password"
                          }
                        >
                          {showConfirm ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-4 mt-4 justify-end">
                    <button
                      onClick={handleChangePassword}
                      className={`text-white px-4 py-2 rounded ${
                        loading
                          ? "bg-green-300 cursor-not-allowed"
                          : "bg-green-500 hover:bg-green-600"
                      }`}
                      disabled={loading}
                    >
                      {loading ? "Saving..." : "Save"}
                    </button>
                    <button
                      onClick={() => {
                        setOldPassword("");
                        setNewPassword("");
                        setConfirmPassword("");
                        setShowOld(false);
                        setShowNew(false);
                        setShowConfirm(false);
                      }}
                      className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                      disabled={loading}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {view === "activity" && role === "admin" && (
                <div>
                  <ActivityLogs />
                </div>
              )}
            </div>
          </div>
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

export default Settings;
