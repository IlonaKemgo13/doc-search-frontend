// components/StatCard.jsx
import React from "react";

const StatCard = ({ icon, label, value }) => {
  return (
    <div className="bg-white shadow-md rounded-xl p-4 flex justify-evenly items-center gap-4 w-full max-w-xs">
      <div className="text-2xl">{icon}</div>
      <div>
        <div className="text-sm text-gray-500">{label}</div>
        <div className="text-xl font-bold text-green-600">{value}</div>
      </div>
    </div>
  );
};

export default StatCard;
