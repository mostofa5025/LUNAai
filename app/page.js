
"use client";

import { useRef, useState } from "react";

export default function Home() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm Luna 💜 It's lovely to meet you. How are you today?",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      setCameraOn(true);
    } catch {
      alert("Please allow camera access in Safari settings.");
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  async function sendMessage() {
    if (!message.trim() || loading) return;

    const text = message.trim();
    setMessages((old) => [...old, { role: "user", text }]);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, { role: "user", content: text }] }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Chat failed");

      setMessages((old) => [
        ...old,
        { role: "assistant", text: data.reply || "I'm here with you 💜" },
      ]);
    } catch {
      setMessages((old) => [
        ...old,
        {
          role: "assistant",
          text: "I couldn't connect just now. Please check the AI API setup.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="luna-app">
      <section className="luna-panel">
        <h1>🌙 LUNA AI</h1>
        <p>Your personal AI companion</p>

        <div style={{ textAlign: "center", padding: "24px 0" }}>
          <div style={{ fontSize: 100 }}>👩🏻‍🦰</div>
          <h2>Luna</h2>
          <p>Here to talk, listen and keep you company 💜</p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="luna-button" onClick={cameraOn ? stopCamera : startCamera}>
            {cameraOn ? "Stop camera" : "Open camera"}
          </button>
          <button
            className="luna-button"
            onClick={() => {
              const text = messages[messages.length - 1]?.text || "Hello!";
              window.speechSynthesis?.speak(new SpeechSynthesisUtterance(text));
            }}
          >
            🔊 Speak
          </button>
        </div>

        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            display: cameraOn ? "block" : "none",
            width: "100%",
            maxWidth: 400,
            margin: "18px auto",
            borderRadius: 16,
          }}
        />

        <h3>💬 Chat with Luna</h3>

        <div style={{ minHeight: 180, margin: "16px 0" }}>
          {messages.map((item, index) => (
            <div
              key={index}
              style={{
                padding: 12,
                margin: "8px 0",
                borderRadius: 12,
                background: item.role === "user" ? "#30234a" : "#222637",
              }}
            >
              <strong>{item.role === "user" ? "You" : "Luna"}</strong>
              <p>{item.text}</p>
            </div>
          ))}
          {loading && <p>Luna is typing...</p>}
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") sendMessage();
            }}
            placeholder="Write a message to Luna..."
            style={{
              flex: 1,
              minWidth: 0,
              padding: 12,
              borderRadius: 10,
              border: "1px solid #555",
              background: "#090b12",
              color: "white",
            }}
          />
          <button className="luna-button" onClick={sendMessage} disabled={loading}>
            Send
          </button>
        </div>

        <p style={{ fontSize: 12, opacity: 0.65, marginTop: 20 }}>
          Camera preview stays on your device. It does not send video to the AI.
          Luna's illustrated avatar is a placeholder, not a live video avatar.
        </p>
      </section>
    </main>
  );
}
