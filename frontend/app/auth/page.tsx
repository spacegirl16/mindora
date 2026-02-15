"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async () => {
    const endpoint = isLogin ? "login" : "register";

    const res = await fetch(`http://127.0.0.1:5000/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();

    if (res.ok) {
      if (isLogin) {
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("username", username);
        router.push("/dashboard");
      } else {
        setMessage("Registered successfully. Please login.");
        setIsLogin(true);
      }
    } else {
      setMessage(data.error || "Something went wrong");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white px-6">
      
      {/* Logo */}
      <img
        src="/mindora.png"
        alt="Mindora Logo"
        className="w-24 h-24 mb-6"
      />

      <h1 className="text-4xl font-bold mb-2">MINDORA</h1>
      <p className="text-gray-400 mb-8">Where Mind Meets Aura.</p>

      <div className="w-full max-w-md bg-gray-900 p-8 rounded-2xl shadow-xl">
        <h2 className="text-2xl font-semibold mb-6 text-center">
          {isLogin ? "Login" : "Register"}
        </h2>

        <input
          type="text"
          placeholder="Username"
          className="w-full p-3 mb-4 rounded-lg bg-gray-800 text-white outline-none"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full p-3 mb-6 rounded-lg bg-gray-800 text-white outline-none"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleSubmit}
          className="w-full p-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-500 font-semibold hover:opacity-90 transition"
        >
          {isLogin ? "Login" : "Create Account"}
        </button>

        {message && (
          <p className="mt-4 text-center text-red-400">{message}</p>
        )}

        <p
          className="mt-6 text-center text-sm text-gray-400 cursor-pointer"
          onClick={() => setIsLogin(!isLogin)}
        >
          {isLogin
            ? "Don't have an account? Register"
            : "Already have an account? Login"}
        </p>
      </div>
    </div>
  );
}