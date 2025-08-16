import React, { useState } from "react";
import Logo from "./elecit.webp";

import { useNavigate } from "react-router-dom";

import axios from "axios";

const Login = () => {
  const [identifier, setIdentifier] = useState("");
  const [motDePass, setMotDePass] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://127.0.0.1:8000/auth/login", {
        identifier,
        mot_de_pass: motDePass,
      });

      localStorage.setItem("token", res.data.access_token);
      localStorage.setItem("user_id", res.data.id_utilisateur);
      localStorage.setItem("nom", res.data.nom);
      localStorage.setItem(
        "user",
        JSON.stringify({
          nom: res.data.nom,
          role: res.data.role,
          id_utilisateur: res.data.id_utilisateur,
        })
      );

      /*
      alert("Login Successfull");*/

      navigate("/dashboard");
    } catch (err) {
      setError("Invalid credentials");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-200 px-4">
      <form
        onSubmit={handleLogin}
        className="max-w-md w-full space-y-6 text-center border rounded-xl px-4 bg-white shadow-md"
      >
        <div className="flex justify-start pt-2 ">
          <img src={Logo} alt="ElecIT Logo" className="h-10" />
        </div>
        <h2 className="text-3xl font-bold mb-6 text-center text-lime-600">
          Login
        </h2>

        {error && <div className="text-red-500 mb-4">{error}</div>}

        <input
          type="text"
          placeholder="Email or Username"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          className="w-full mb-4 p-2 border rounded-xl"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={motDePass}
          onChange={(e) => setMotDePass(e.target.value)}
          className="w-full mb-4 p-2 border rounded-xl"
          minLength={4}
          required
        />

        <button
          type="submit"
          className="w-full bg-lime-600 hover:bg-lime-400 text-white font-semibold py-2 rounded-xl"
        >
          Log In
        </button>

        <p className="text-center text-sm mt-4">
          Don't have an account?{" "}
          <a href="/register" className="text-blue-500">
            Register
          </a>
        </p>

        <footer className="text-center text-xs p-4 text-gray-500">
          © 2025 ElecIT Engineering
        </footer>
      </form>
    </div>
  );
};

export default Login;
