import React, { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import { FaBell } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const fullName = localStorage.getItem("nom");
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const getInitials = (name) => {
    if (!name) return "??";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || "?";
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const initials = getInitials(fullName);

  //Fetch notifications from backend
  const fetchNotifications = async () => {
    try {
      const res = await axiosInstance.get("/notifications/", {
        headers: {
          Authorization: ` Bearer ${localStorage.getItem("token")}`,
        },
      });
      console.log("Notifications fetched:", res.data);
      setNotifications(res.data);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  };

  //Mark notification as read and navigate
  const handleNotificationClick = async (notif) => {
    try {
      await axiosInstance.post(
        `/notifications/mark-read/${notif.id_notification}`,
        null,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setNotifications((prev) =>
        prev.map((n) =>
          n.id_notification === notif.id_notification
            ? { ...n, lecture: true }
            : n
        )
      );

      if (notif.id_document) {
        navigate(`/documents/${notif.id_document}`);
      } else {
        alert("This document may have been deleted.");
      }
    } catch (error) {
      console.error("Failed to mark as read", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    if (open) fetchNotifications();
  }, [open]);

  const unreadCount = notifications.filter((n) => !n.lecture).length;

  return (
    <div className="w-full flex justify-end items-center bg-white p-4 shadow relative">
      <div className="relative mr-4">
        <button onClick={() => setOpen(!open)} className="relative">
          <FaBell className="w-5 h-5 text-gray-700" />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full" />
          )}
        </button>

        {open && (
          <div className="absolute right-0 mt-3 w-96 max-h-[400px] overflow-y-auto bg-white border shadow-xl rounded-xl p-4 z-50">
            <h3 className="font-bold text-lg mb-3">Notifications</h3>
            {notifications.length === 0 ? (
              <p className="text-gray-500 text-sm">No notifications</p>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id_notification}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-3 mb-2 cursor-pointer rounded-md ${
                    notif.lecture ? "bg-gray-100" : "bg-blue-100"
                  }`}
                >
                  <p className="text-sm">{notif.message}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(notif.date_notification).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div className="bg-gray-200 text-green-700 font-bold rounded-full w-10 h-10 flex items-center justify-center">
        {initials}
      </div>
    </div>
  );
};

export default Header;
