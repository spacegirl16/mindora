"use client";

import { useState, useEffect, useMemo } from "react";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  ChartOptions,
} from "chart.js";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

const API = "http://127.0.0.1:5000";

export default function Dashboard() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const dark = theme === "dark";

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (!savedToken) {
      window.location.href = "/auth";
    } else {
      setToken(savedToken);
      fetchSummary(savedToken);
    }
  }, []);

  const fetchSummary = async (authToken: string) => {
    const res = await fetch(`${API}/weekly-summary`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    if (res.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/auth";
      return;
    }

    const data = await res.json();
    setSummary(data);
  };

  const analyzeMood = async () => {
    if (!text.trim() || !token) return;

    const res = await fetch(`${API}/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text }),
    });

    const data = await res.json();
    setResult(data);
    fetchSummary(token);
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    const username = localStorage.getItem("username") || "User";

    doc.setFontSize(18);
    doc.text("MINDORA Mental Health Report", 14, 20);

    doc.setFontSize(12);
    doc.text(`User: ${username}`, 14, 30);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 38);

    if (result) {
      autoTable(doc, {
        startY: 50,
        head: [["Metric", "Value"]],
        body: [
          ["Sentiment", result.sentiment],
          ["Emotion", result.emotion],
          ["Confidence", `${result.confidence}%`],
          ["Risk", result.risk_detected ? "Alert" : "Safe"],
        ],
      });
    }

    if (summary) {
      autoTable(doc, {
        startY: 110,
        head: [["Weekly Summary"]],
        body: [[summary.ai_summary]],
      });
    }

    doc.save("mindora_report.pdf");
  };

  const moodData = useMemo(() => {
    if (!summary) return null;
    return {
      labels: ["Positive", "Negative"],
      datasets: [
        {
          data: [summary.positive, summary.negative],
          backgroundColor: ["#22c55e", "#ef4444"],
          borderWidth: 0,
        },
      ],
    };
  }, [summary]);

  const barData = useMemo(() => {
    if (!summary) return null;
    return {
      labels: ["Mood Score"],
      datasets: [
        {
          label: "Score %",
          data: [summary.mood_score],
          backgroundColor: dark
            ? "rgba(139,92,246,0.8)"
            : "rgba(139,92,246,0.6)",
        },
      ],
    };
  }, [summary, dark]);

  const chartOptions: ChartOptions<"bar"> = {
    responsive: true,
    animation: { duration: 0 },
    plugins: {
      legend: {
        labels: {
          color: dark ? "#ffffff" : "#111111",
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: dark ? "#ffffff" : "#111111",
        },
        grid: { display: false },
      },
      y: {
        ticks: {
          color: dark ? "#ffffff" : "#111111",
        },
        grid: {
          color: dark
            ? "rgba(255,255,255,0.1)"
            : "rgba(0,0,0,0.1)",
        },
      },
    },
  };

  return (
    <div className={`${dark ? "bg-black text-white" : "bg-white text-black"} min-h-screen px-6 py-10 transition-all`}>

      {/* HEADER */}
      <div className="text-center mb-12">
        <h1
          className="text-6xl font-bold tracking-wide"
          style={{ fontFamily: "Times New Roman" }}
        >
          MINDORA
        </h1>
        <p className="italic mt-3 opacity-70">
          Bhavani Goud's Initiative
        </p>

        <div className="flex justify-center gap-4 mt-6">
          <button
            onClick={() =>
              setTheme(dark ? "light" : "dark")
            }
            className="px-4 py-2 bg-gray-700 text-white rounded-lg"
          >
            Toggle Theme
          </button>

          <button
            onClick={() => {
              localStorage.clear();
              window.location.href = "/auth";
            }}
            className="px-4 py-2 bg-red-500 text-white rounded-lg"
          >
            Logout
          </button>
        </div>
      </div>

      {/* INPUT */}
      <textarea
        rows={4}
        placeholder="How are you feeling today?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        className={`w-full p-4 rounded-xl mb-6 border 
        ${dark ? "bg-gray-900 text-white border-gray-700" : "bg-gray-100 text-black border-gray-300"}`}
      />

      <button
        onClick={analyzeMood}
        className="w-full bg-gradient-to-r from-purple-600 to-pink-500 py-3 rounded-xl text-white font-semibold mb-10"
      >
        Analyze Mood
      </button>

      {/* SUMMARY */}
      {summary && (
        <div
          className={`p-6 rounded-2xl mb-10 border 
          ${dark ? "bg-gray-900 border-gray-700" : "bg-gray-100 border-gray-300"}`}
        >
          <h2 className="text-2xl font-semibold mb-3">
            Weekly AI Summary
          </h2>
          <p>{summary.ai_summary}</p>
        </div>
      )}

      {/* CHARTS */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div
            className={`p-6 rounded-2xl border 
            ${dark ? "bg-gray-900 border-gray-700" : "bg-gray-100 border-gray-300"}`}
          >
            <h2 className="text-xl font-semibold mb-4">
              Mood Breakdown
            </h2>
            {moodData && <Pie data={moodData} />}
          </div>

          <div
            className={`p-6 rounded-2xl border 
            ${dark ? "bg-gray-900 border-gray-700" : "bg-gray-100 border-gray-300"}`}
          >
            <h2 className="text-xl font-semibold mb-4">
              Mood Score
            </h2>
            {barData && (
              <Bar data={barData} options={chartOptions} />
            )}
          </div>
        </div>
      )}

      {/* PDF */}
      <button
        onClick={downloadPDF}
        className="mt-12 bg-green-500 text-white px-8 py-3 rounded-xl font-semibold"
      >
        Download Report
      </button>
    </div>
  );
}