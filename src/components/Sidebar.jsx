import React, { useEffect, useState, useCallback } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AiFillHome } from "react-icons/ai";
import { HiDocumentText } from "react-icons/hi";
import { FiFolder, FiSettings, FiChevronDown } from "react-icons/fi";
import { GiChecklist } from "react-icons/gi";
import { FaUserCog } from "react-icons/fa";
import axiosInstance from "../utils/axiosInstance";

const Sidebar = () => {
  const [role, setRole] = useState(null);
  const [categories, setCategories] = useState([]);
  const [expanded, setExpanded] = useState(false);

  // which categories are open
  const [openCategoryDocs, setOpenCategoryDocs] = useState({});
  // docs cache by category
  const [documentsByCategory, setDocumentsByCategory] = useState({});

  const navigate = useNavigate();

  // read role from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setRole(parsedUser.role);
      } catch {}
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axiosInstance.get("/categories");
      setCategories(res.data || []);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  }, []);

  const fetchDocsForCategory = useCallback(async (categoryId) => {
    try {
      const res = await axiosInstance.get(
        `/categories/${categoryId}/documents`
      );
      setDocumentsByCategory((prev) => ({
        ...prev,
        [categoryId]: res.data || [],
      }));
    } catch (err) {
      console.error("Failed to fetch documents:", err);
    }
  }, []);

  const toggleDocuments = async (categoryId) => {
    setOpenCategoryDocs((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));

    // Always (re)fetch when opening to stay fresh
    const willBeOpen = !openCategoryDocs[categoryId];
    if (willBeOpen) {
      await fetchDocsForCategory(categoryId);
    }
  };

  // fetch categories when Arborescence is expanded
  useEffect(() => {
    if (expanded) fetchCategories();
  }, [expanded, fetchCategories]);

  // 🔔 Listen for a simple global event to refresh arborescence
  useEffect(() => {
    const handler = (e) => {
      // Always refresh categories
      fetchCategories();

      // If a specific category changed (e.g., document added/deleted there)
      const categoryId = e?.detail?.categoryId;
      if (categoryId) {
        // only refetch if it's currently open (for smoother UX)
        if (openCategoryDocs[categoryId]) {
          fetchDocsForCategory(categoryId);
        } else {
          // update cache anyway, so it’s fresh when user expands later
          fetchDocsForCategory(categoryId);
        }
      } else {
        // if no category specified, refresh any open categories' docs
        Object.entries(openCategoryDocs).forEach(([cid, isOpen]) => {
          if (isOpen) fetchDocsForCategory(Number(cid));
        });
      }
    };

    window.addEventListener("arboRefresh", handler);
    return () => window.removeEventListener("arboRefresh", handler);
  }, [fetchCategories, fetchDocsForCategory, openCategoryDocs]);

  const linkClass = ({ isActive }) =>
    `p-2 rounded flex items-center gap-2 font-medium ${
      isActive
        ? "bg-blue-500 text-white shadow-md"
        : "text-gray-700 hover:bg-blue-100"
    }`;

  return (
    <div className="w-56 h-screen bg-gray-100 p-4 flex flex-col gap-4 shadow-md overflow-y-auto">
      <h1 className="text-2xl font-bold text-green-600 mb-4">DocSearch</h1>

      <nav className="flex flex-col gap-3">
        <NavLink to="/dashboard" className={linkClass}>
          <AiFillHome size={18} /> Accueil
        </NavLink>
        <NavLink to="/categories" className={linkClass}>
          <FiFolder size={18} /> Catégories
        </NavLink>
        <NavLink to="/documents" className={linkClass}>
          <HiDocumentText size={18} /> Documents
        </NavLink>
        <NavLink to="/procedures" className={linkClass}>
          <GiChecklist size={18} /> Procédures
        </NavLink>

        <button
          onClick={() => setExpanded(!expanded)}
          className="text-left p-2 rounded flex items-center justify-between gap-2 font-medium text-gray-700 hover:bg-blue-100"
        >
          <span className="flex items-center gap-2">
            <FiFolder size={18} />
            Arborescence
          </span>
          <FiChevronDown
            className={`transform transition-transform duration-300 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>

        {expanded && (
          <div className="ml-4 space-y-1">
            {categories.map((cat) => (
              <div key={cat.id_categorie}>
                <button
                  onClick={() => toggleDocuments(cat.id_categorie)}
                  className="pl-10 text-sm text-left text-gray-700 hover:underline font-semibold flex items-center justify-between w-full"
                >
                  {cat.nom_categorie}
                  <FiChevronDown
                    className={`transform transition-transform duration-300 ${
                      openCategoryDocs[cat.id_categorie] ? "rotate-180" : ""
                    }`}
                    size={14}
                  />
                </button>

                <div
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    openCategoryDocs[cat.id_categorie]
                      ? "max-h-96 opacity-100 mt-1"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  <ul className="ml-6 pl-12 text-sm text-gray-600">
                    {documentsByCategory[cat.id_categorie]?.map((doc) => (
                      <li
                        key={doc.id}
                        className="cursor-pointer hover:text-blue-600"
                        onClick={() => navigate(`/documents/${doc.id}`)}
                      >
                        {doc.titre}
                      </li>
                    ))}
                    {Array.isArray(documentsByCategory[cat.id_categorie]) &&
                      documentsByCategory[cat.id_categorie].length === 0 && (
                        <li className="text-gray-400 italic">No documents</li>
                      )}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )}

        <NavLink to="/settings" className={linkClass}>
          <FiSettings size={18} /> Paramètres
        </NavLink>

        {role === "admin" && (
          <NavLink to="/userManagement" className={linkClass}>
            <FaUserCog size={18} /> Gestion Utilisateur
          </NavLink>
        )}
      </nav>
    </div>
  );
};

export default Sidebar;
