"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, Bell, ChevronDown, CircleHelp, Compass, FileText, Folder,
  History, Home, Image as ImageIcon, Menu, Mic, Moon, MoreHorizontal,
  Paperclip, Plus, Search, Send, Settings, Sparkles, Sun, WandSparkles,
  Globe, MessageSquare, X
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const starter = [
  { title: "Explain a difficult topic", prompt: "Explain a difficult topic in simple terms." },
  { title: "Create something new", prompt: "Help me brainstorm a creative project." },
  { title: "Write or debug code", prompt: "Help me write or debug some code." }
];

function InfinityMark() {
  return <div className="infinity-wrap" aria-label="SYNORA infinity logo"><svg viewBox="0 0 240 120" className="infinity-svg"><defs><linearGradient id="ig" x1="0" x2="1"><stop stopColor="#b14cff"/><stop offset=".52" stopColor="#8c5bff"/><stop offset="1" stopColor="#27c9ff"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><path className="infinity-path" d="M120 60 C82 8 24 15 24 60 C24 105 82 112 120 60 C158 8 216 15 216 60 C216 105 158 112 120 60Z" fill="none" stroke="url(#ig)" strokeWidth="11" strokeLinecap="round" filter="url(#glow)"/><path d="M120 60 C82 8 24 15 24 60 C24 105 82 112 120 60 C158 8 216 15 216 60 C216 105 158 112 120 60Z" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2"/></svg></div>;
}

export default function HomePage() {
  const [dark, setDark] = useState(true);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [chats, setChats] = useState([]);
  const [active, setActive] = useState(null);
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notice, setNotice] = useState("");
  const inputRef = useRef(null);
  const fileRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("synora_chats") || "[]");
      setChats(saved);
    } catch {}
    const theme = localStorage.getItem("synora_theme");
    if (theme === "light") setDark(false);
  }, []);

  useEffect(() => { localStorage.setItem("synora_theme", dark ? "dark" : "light"); }, [dark]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);

  const persist = (nextChats) => {
    setChats(nextChats);
    localStorage.setItem("synora_chats", JSON.stringify(nextChats));
  };

  const newChat = () => { setActive(null); setMessages([]); setText(""); setFile(null); inputRef.current?.focus(); };

  const openChat = (chat) => { setActive(chat.id); setMessages(chat.messages || []); };

  async function sendMessage(value = text) {
    const prompt = value.trim();
    if ((!prompt && !file) || busy) return;
    const userMessage = { role: "user", content: prompt || "Please analyze the attached file.", id: Date.now() };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setText("");
    setBusy(true);
    setNotice("");
    const selectedFile = file;
    setFile(null);
    try {
      let response;
      if (selectedFile) {
        const form = new FormData();
        form.append("messages", JSON.stringify(nextMessages));
        form.append("file", selectedFile);
        response = await fetch(`${API}/api/chat`, { method: "POST", body: form });
      } else {
        response = await fetch(`${API}/api/chat`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: nextMessages })
        });
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not reach SYNORA.");
      const assistant = { role: "assistant", content: data.reply, id: Date.now() + 1 };
      const finalMessages = [...nextMessages, assistant];
      setMessages(finalMessages);
      const id = active || String(Date.now());
      setActive(id);
      const existing = chats.filter((c) => c.id !== id);
      persist([{ id, title: prompt.slice(0, 48) || "File conversation", messages: finalMessages, updatedAt: Date.now() }, ...existing].slice(0, 60));
    } catch (err) {
      setMessages((current) => [...current, { role: "assistant", content: `I couldn't complete that request: ${err.message}. Check that the SYNORA API is running and configured.`, id: Date.now() + 2, error: true }]);
    } finally { setBusy(false); }
  }

  const startVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { setNotice("Voice input is not supported in this browser. Try a supported browser or the mobile app."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.onresult = (event) => setText((old) => `${old}${event.results[0][0].transcript}`);
    recognition.onerror = () => setNotice("Microphone input was not available.");
    recognition.start();
  };

  return <main className={dark ? "app dark" : "app light"}>
    {sidebarOpen && <aside className="sidebar">
      <div className="brand"><div className="mini-mark"><InfinityMark /></div><div><b>SYNORA <span>AI</span></b><small>Think beyond limits</small></div><button className="icon-btn close-side" onClick={() => setSidebarOpen(false)}><X size={17}/></button></div>
      <button className="new-chat" onClick={newChat}><Plus size={18}/> New chat</button>
      <div className="side-search"><Search size={16}/><input placeholder="Search chats..." onChange={(e) => setNotice(e.target.value ? "Search is currently filtering recent chats below." : "")}/></div>
      <nav className="nav-list">
        <button className="nav-item active"><Home size={17}/> Home</button>
        <button className="nav-item" onClick={newChat}><MessageSquare size={17}/> Chat</button>
        <button className="nav-item"><History size={17}/> History</button>
        <button className="nav-item"><Compass size={17}/> Explore</button>
        <button className="nav-item"><Folder size={17}/> Projects</button>
        <button className="nav-item"><FileText size={17}/> File manager</button>
      </nav>
      <div className="side-label">RECENT CHATS</div>
      <div className="chat-list">{chats.map((chat) => <button key={chat.id} className={`chat-link ${active === chat.id ? "selected" : ""}`} onClick={() => openChat(chat)}><MessageSquare size={14}/><span>{chat.title || "New conversation"}</span></button>)}</div>
      <div className="sidebar-bottom">
        <div className="upgrade"><div className="upgrade-icon">✦</div><b>Explore more with SYNORA</b><p>Unlock advanced AI tools and capabilities.</p><button onClick={() => setNotice("Plans and subscriptions will be connected in a later release.")}>Explore plans <span>→</span></button></div>
        <button className="profile"><div className="avatar">S</div><div><b>Guest user</b><small>Local session</small></div><Settings size={17}/></button>
      </div>
    </aside>}
    <section className="workspace">
      <header className="topbar">
        <div className="top-left">{!sidebarOpen && <button className="icon-btn" onClick={() => setSidebarOpen(true)}><Menu size={19}/></button>}<span className="crumb">SYNORA AI <i>/</i> {messages.length ? "Chat" : "Home"}</span></div>
        <div className="top-actions"><div className="model-pill"><Sparkles size={15}/> Gemini model <ChevronDown size={15}/></div><button className="icon-btn" title="Toggle theme" onClick={() => setDark(!dark)}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button><button className="icon-btn" title="Notifications" onClick={() => setNotice("You're all caught up.")}><Bell size={18}/></button><div className="avatar top-avatar">S</div></div>
      </header>
      <div className={`main-content ${messages.length ? "conversation" : ""}`}>
        {!messages.length ? <div className="hero">
          <div className="hero-logo"><InfinityMark /></div>
          <h1>Meet <span>SYNORA</span></h1>
          <p className="tagline">Think Beyond. Create Without Limits.</p>
          <p className="welcome">What would you like to explore today?</p>
          <div className="suggestions">{starter.map((s) => <button key={s.title} className="suggestion" onClick={() => sendMessage(s.prompt)}><span className="suggestion-icon"><WandSparkles size={17}/></span><span><b>{s.title}</b><small>{s.prompt}</small></span></button>)}</div>
        </div> : <div className="messages">{messages.map((m) => <div key={m.id} className={`message ${m.role}`}><div className="message-avatar">{m.role === "assistant" ? <InfinityMark/> : "Y"}</div><div className="message-body"><b>{m.role === "assistant" ? "SYNORA" : "You"}</b><p>{m.content}</p></div></div>)}{busy && <div className="typing"><InfinityMark/><span>SYNORA is thinking...</span></div>}<div ref={bottomRef}/></div>}
        {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice("")}><X size={14}/></button></div>}
        <div className="composer-wrap">
          {file && <div className="file-chip"><FileText size={14}/>{file.name}<button onClick={() => setFile(null)}><X size={13}/></button></div>}
          <div className="composer">
            <button className="composer-spark" title="SYNORA tools"><Sparkles size={20}/></button>
            <textarea ref={inputRef} rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} placeholder="Ask SYNORA anything..." />
            <div className="composer-tools">
              <input ref={fileRef} type="file" hidden accept="image/*,.pdf,.docx,.txt,.md,.csv,.json,.js,.py,.html,.css" onChange={(e) => setFile(e.target.files?.[0] || null)}/>
              <button className="tool-btn" title="Attach file" onClick={() => fileRef.current?.click()}><Paperclip size={19}/></button>
              <button className="tool-btn" title="Image studio" onClick={() => setNotice("Image generation integration will be enabled when an image provider is configured.")}><ImageIcon size={19}/></button>
              <button className="tool-btn" title="Voice input" onClick={startVoice}><Mic size={19}/></button>
              <button className="send-btn" disabled={busy || (!text.trim() && !file)} onClick={() => sendMessage()}><Send size={18}/></button>
            </div>
          </div>
          <div className="disclaimer">SYNORA can make mistakes. Check important information.</div>
        </div>
      </div>
      <footer className="footer"><span>✦</span> Powered by SYNORA AI <span className="footer-dot">•</span> Your ideas, without limits</footer>
    </section>
  </main>;
}
