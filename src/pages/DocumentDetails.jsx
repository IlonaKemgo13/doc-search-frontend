// src/pages/DocumentDetails.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import {
  FaArrowLeft,
  FaDownload,
  FaRegCalendarAlt,
  FaUser,
} from "react-icons/fa";

const DocumentDetails = () => {
  const { id } = useParams();
  const [document, setDocument] = useState(null);
  const [error, setError] = useState("");

  const handleDownload = async (e, doc) => {
    e.stopPropagation();
    try {
      // backend returns { id: doc.id_document, ... } so doc.id exists
      const res = await axiosInstance.get(`/documents/download/${doc.id}`, {
        responseType: "blob",
      });

      // Extract filename or fall back to title + extension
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
      alert("We couldn't download the file. Please try again.");
    }
  };

  useEffect(() => {
    const fetchDocument = async () => {
      try {
        const res = await axiosInstance.get(`/documents/${id}`);
        setDocument(res.data);
      } catch (err) {
        setError("Failed to fetch document");
        console.error(err);
      }
    };

    fetchDocument();
  }, [id]);

  if (error) {
    return <div className="p-6 text-red-500">{error}</div>;
  }

  if (!document) {
    return <div className="p-6">Loading document...</div>;
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-6 overflow-y-auto">
          <div className="flex items-center mb-6 gap-3">
            <Link to="/documents" className="text-blue-600 hover:underline">
              <FaArrowLeft className="inline mr-1" /> Back to documents
            </Link>
          </div>

          <div className="bg-white ml-40 items-center shadow-xl rounded p-6 max-w-3xl">
            <h1 className="text-2xl font-bold mb-2 text-center">
              {document.titre}
            </h1>
            <p className="text-gray-700 mb-4 text-center">
              {document.description}
            </p>

            <div className="text-md text-gray-600 mb-2 flex items-center gap-2 pl-24 pb-4">
              <FaUser /> Uploaded by:{" "}
              <span className="font-semibold">{document.uploaded_by}</span>
            </div>
            <div className="text-md text-gray-600 mb-2 flex items-center gap-2 pl-24 pb-4">
              <FaRegCalendarAlt /> Date:{" "}
              {new Date(document.date).toLocaleDateString()}
            </div>
            <div className="text-md text-gray-600 mb-2 flex items-center gap-2 pl-24 pb-4">
              Category:{" "}
              <span className="font-semibold">{document.category}</span>
            </div>
            <div className="text-md text-gray-600 mb-2 flex items-center gap-2 pl-24 pb-4">
              Size: <span className="font-semibold">{document.size_kb} KB</span>
            </div>
            {document.tags?.length > 0 && (
              <div className="text-md text-gray-600 mb-2 flex items-center gap-2 pl-24 pb-4">
                Tags:{" "}
                {document.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-block bg-green-100 text-green-700 px-2 py-1 rounded mr-2 text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-4 mt-6 text-center justify-center">
              <a
                href={`http://127.0.0.1:8000/${document.chemin_fichier}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-500 text-white px-4 py-2 rounded shadow hover:bg-blue-600"
              >
                View Document
              </a>
              <button
                title="Download"
                onClick={(e) => handleDownload(e, document)}
                className="flex items-center bg-green-500 text-white px-4 py-2 rounded shadow hover:bg-green-600"
              >
                <FaDownload className="mr-2" />
                Download
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DocumentDetails;
