import React, { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import { MdPreview } from "react-icons/md";

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await axiosInstance.get("/documents/historique");
        setLogs(res.data);
      } catch (err) {
        console.error("Erreur en récupérant l'historique", err);
      }
    };

    fetchLogs();
  }, []);

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Historique des Modifications</h2>
      {logs.length === 0 ? (
        <p>Aucune activité trouvée.</p>
      ) : (
        <table className="w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left">Document</th>
              <th className="p-2 text-left">Action</th>
              <th className="p-2 text-left">Utilisateur</th>
              <th className="p-2 text-left">Poste</th>
              <th className="p-2 text-left">Date</th>
              <th className="p-2 text-left"></th>
            </tr>
          </thead>
          <tbody>
            {logs.map((h, index) => (
              <tr key={index} className="border-t">
                <td className="p-2">{h.titre}</td>
                <td className="p-2 capitalize">{h.action}</td>
                <td className="p-2">{h.user}</td>
                <td className="p-2">{h.poste}</td>
                <td className="p-2">{new Date(h.date).toLocaleString()}</td>
                <td className="p-2">
                  <button
                    className="text-blue-600 underline"
                    onClick={() =>
                      window.open(
                        `http://localhost:8000/${h.chemin_fichier}`,
                        "_blank"
                      )
                    }
                  >
                    <MdPreview className="text-blue-500 hover:text-blue-700" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ActivityLogs;
