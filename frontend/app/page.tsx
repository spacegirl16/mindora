"use client";

import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-6 text-center">

      <img
        src="/mindora.png"
        alt="Mindora Logo"
        className="w-28 h-28 mb-6 object-contain"
      />

      <h1 className="text-5xl font-bold mb-4 tracking-wide">
        MINDORA
      </h1>

      <p className="text-gray-400 max-w-xl mb-8 text-lg">
        AI-powered mental wellness tracking platform that understands your emotions,
        detects patterns, and gives intelligent weekly insights.
      </p>

      <div className="flex gap-4 flex-wrap justify-center">
        <button
          onClick={() => router.push("/auth")}
          className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 font-semibold hover:opacity-90 transition"
        >
          Get Started
        </button>

        <button
          onClick={() => router.push("/dashboard")}
          className="px-8 py-3 rounded-xl border border-gray-600 hover:bg-gray-800 transition"
        >
          Dashboard
        </button>
      </div>

      <p className="text-sm text-gray-500 mt-10">
        Where Mind Meets Aura.
      </p>

    </main>
  );
}