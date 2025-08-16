import React from "react";
import { Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Categories from "./pages/Categories";
import CategoryDetails from "./pages/CategoryDetails";
import Documents from "./pages/Documents";
import Settings from "./pages/Settings";
import UserManagement from "./pages/UserManagement";

import DocumentDetails from "./pages/DocumentDetails";
import Procedures from "./pages/Procedures";
import ProcedureDetails from "./pages/ProcedureDetails";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/categories" element={<Categories />} />
      <Route path="/categories/:id" element={<CategoryDetails />} />
      <Route path="/documents" element={<Documents />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/userManagement" element={<UserManagement />} />
      <Route path="/procedures" element={<Procedures />} />
      <Route path="/documents/:id" element={<DocumentDetails />} />

      <Route path="/procedures/:id" element={<ProcedureDetails />} />
    </Routes>
  );
}

export default App;
