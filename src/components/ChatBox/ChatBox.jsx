import { useEffect, useRef, useState } from "react";
import Bot from "../../assets/Bot.png";

// ১) এখানে আপনার Render সার্ভারের ঠিকানা বসান (শেষে / দেবেন না)
const BOT_URL = "https://smart-home-ai-assistant-backend.onrender.com";

export default function ChatBox() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: "আসসালামু আলাইকুম! কীভাবে সাহায্য করতে পারি?" },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  async function send(e) {
    e.preventDefault();
    const message = text.trim();
    if (!message || loading) return;

    setMessages((m) => [...m, { from: "user", text: message }]);
    setText("");
    setLoading(true);

    try {
      const res = await fetch(`${BOT_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // ২) সার্ভার অন্য নাম চাইলে "message" বদলান
        body: JSON.stringify({ message }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      // ৩) সার্ভার উত্তর অন্য নামে পাঠালে "reply" বদলান
      if (!data.reply) throw new Error("No reply field");
      setMessages((m) => [...m, { from: "bot", text: data.reply }]);
    } catch (err) {
      console.error(err);
      setMessages((m) => [
        ...m,
        { from: "bot", text: "দুঃখিত, এখন উত্তর দেওয়া যাচ্ছে না। কল করুন: 01969723844" },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="flex h-[28rem] max-h-[70vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border bg-white text-slate-900 shadow-2xl">
          <div className="bg-blue-700 px-4 py-3 font-semibold text-white">
            Smart Home Service BD
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {messages.map((m, i) => (
              <div key={i} className={m.from === "user" ? "text-right" : "text-left"}>
                <span
                  className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-left ${
                    m.from === "user" ? "bg-blue-600 text-white" : "bg-slate-100"
                  }`}
                >
                  {m.text}
                </span>
              </div>
            ))}
            {loading && <p className="text-slate-500">লিখছে...</p>}
            <div ref={endRef} />
          </div>

          <form onSubmit={send} className="flex gap-2 border-t p-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="আপনার প্রশ্ন লিখুন"
              aria-label="আপনার প্রশ্ন"
              className="min-w-0 flex-1 rounded-full border px-3 py-2 text-sm outline-none focus:border-blue-600"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-blue-700 px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              পাঠান
            </button>
          </form>
        </div>
      )}


             <div className="flex flex-col items-center gap-1">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "চ্যাট বন্ধ করুন" : "চ্যাট খুলুন"}
          className="h-14 w-14 overflow-hidden rounded-full bg-blue-700 text-2xl text-white shadow-lg"
        >
          {open ? "✕" : <img src={Bot} alt="চ্যাট" className="h-full w-full object-cover" />}
        </button>
        <span className="rounded-full bg-blue-400 px-2 py-0.5 text-xs font-semibold text-black shadow">
          24/7 Support
        </span>
      </div>
    </div>
  );
}