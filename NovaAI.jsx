import { useState, useEffect, useRef, useCallback } from "react";

// ── Translations ──────────────────────────────────────────────────────────────
const i18n = {
  en: {
    appName: "Nova",
    tagline: "Your intelligent companion",
    placeholder: "Ask me anything…",
    send: "Send",
    typing: "Nova is thinking",
    newChat: "New Chat",
    settings: "Settings",
    about: "About",
    home: "Home",
    chat: "Chat",
    clearChat: "Clear chat",
    language: "Language",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    noMessages: "Start a conversation",
    noMessagesHint: "Nova speaks English & Swahili",
    welcomeTitle: "Welcome to Nova",
    welcomeBody: "A next-generation AI assistant built for East Africa and the world.",
    feature1: "Multilingual — English & Swahili",
    feature2: "Works offline with cached responses",
    feature3: "Fast, private, and always available",
    startChat: "Start chatting",
    aboutTitle: "About Nova",
    aboutBody: "Nova is an open-source AI assistant powered by Claude. Built with ❤️ for accessibility.",
    version: "Version 1.0.0",
    online: "Online",
    offline: "Offline",
    you: "You",
    settingsTitle: "Preferences",
  },
  sw: {
    appName: "Nova",
    tagline: "Msaidizi wako wa akili",
    placeholder: "Niulize chochote…",
    send: "Tuma",
    typing: "Nova inafikiria",
    newChat: "Mazungumzo Mapya",
    settings: "Mipangilio",
    about: "Kuhusu",
    home: "Nyumbani",
    chat: "Gumzo",
    clearChat: "Futa gumzo",
    language: "Lugha",
    theme: "Mandhari",
    light: "Mwanga",
    dark: "Giza",
    noMessages: "Anza mazungumzo",
    noMessagesHint: "Nova inazungumza Kiingereza & Kiswahili",
    welcomeTitle: "Karibu Nova",
    welcomeBody: "Msaidizi wa AI wa kizazi kipya ulioundwa kwa Afrika Mashariki na dunia.",
    feature1: "Lugha nyingi — Kiingereza & Kiswahili",
    feature2: "Inafanya kazi nje ya mtandao",
    feature3: "Haraka, ya faragha, na inapatikana daima",
    startChat: "Anza kuzungumza",
    aboutTitle: "Kuhusu Nova",
    aboutBody: "Nova ni msaidizi wa AI wa chanzo huria unaotumia Claude. Iliyoundwa kwa ❤️.",
    version: "Toleo 1.0.0",
    online: "Mtandaoni",
    offline: "Nje ya Mtandao",
    you: "Wewe",
    settingsTitle: "Mapendeleo",
  },
};

// ── Mock AI responses ─────────────────────────────────────────────────────────
const mockResponses = {
  en: [
    "That's a fascinating question! Nova is here to help you explore ideas, answer questions, and assist with tasks — all in English or Swahili.",
    "Great point! As an AI assistant, I process your input and generate helpful, contextual responses. What else would you like to know?",
    "I'm designed to be fast, accurate, and culturally aware. I understand both English and Swahili nuances.",
    "Nova can help with writing, summarizing, translating, answering questions, and much more. What's on your mind?",
    "Interesting! Let me think about that… Nova is built on state-of-the-art language models optimized for East African users.",
  ],
  sw: [
    "Swali zuri sana! Nova ipo hapa kukusaidia kuchunguza mawazo, kujibu maswali, na kusaidia na kazi — kwa Kiingereza au Kiswahili.",
    "Nzuri! Kama msaidizi wa AI, ninasindua ingizo lako na kutoa majibu ya kusaidia. Ungependa kujua nini kingine?",
    "Nimejengwa kuwa wa haraka, sahihi, na mwenye ufahamu wa utamaduni. Ninaelewa vivuli vya Kiingereza na Kiswahili.",
    "Nova inaweza kusaidia na uandishi, muhtasari, tafsiri, majibu ya maswali, na mengi zaidi. Una nini akilini?",
    "Inavutia! Niache nifikirie… Nova imejengwa juu ya mifano ya lugha ya hali ya juu iliyoboreshwa kwa watumiaji wa Afrika Mashariki.",
  ],
};

// ── Detect language (very simple heuristic) ──────────────────────────────────
const detectLanguage = (text) => {
  const swWords = ["habari", "karibu", "asante", "sawa", "ndiyo", "hapana", "mimi", "wewe", "gumzo", "swali"];
  const lower = text.toLowerCase();
  return swWords.some((w) => lower.includes(w)) ? "sw" : "en";
};

// ── Icons ─────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 20 }) => {
  const icons = {
    send: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
    menu: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    close: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    home: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    chat: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
    settings: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
    info: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
    sun: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
    moon: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>,
    wifi: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>,
    "wifi-off": <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a11 11 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.56 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>,
    star: <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  };
  return icons[name] || null;
};

// ── Main App ──────────────────────────────────────────────────────────────────
export default function NovaAI() {
  const [page, setPage] = useState("home");
  const [lang, setLang] = useState("en");
  const [theme, setTheme] = useState("dark");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isOnline] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const t = i18n[lang];

  const isDark = theme === "dark";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text) return;
    const detectedLang = detectLanguage(text);
    setInput("");
    const userMsg = { id: Date.now(), role: "user", text, ts: new Date() };
    setMessages((m) => [...m, userMsg]);
    setIsTyping(true);
    await new Promise((r) => setTimeout(r, 1200 + Math.random() * 800));
    const pool = mockResponses[detectedLang] || mockResponses.en;
    const reply = pool[Math.floor(Math.random() * pool.length)];
    setIsTyping(false);
    setMessages((m) => [...m, { id: Date.now() + 1, role: "assistant", text: reply, ts: new Date() }]);
  }, [input]);

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const clearChat = () => setMessages([]);

  const fmtTime = (d) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  // ── Styles ──────────────────────────────────────────────────────────────────
  const css = {
    // tokens
    bg: isDark ? "#0a0a0f" : "#f5f4f0",
    surface: isDark ? "#13131a" : "#ffffff",
    surface2: isDark ? "#1c1c28" : "#f0eff9",
    border: isDark ? "#2a2a3a" : "#e2e0f0",
    text: isDark ? "#e8e6ff" : "#1a1825",
    textMuted: isDark ? "#7070a0" : "#8888aa",
    accent: "#7c5cfc",
    accentLight: isDark ? "#9d82fc" : "#6b4ef0",
    accentBg: isDark ? "rgba(124,92,252,0.15)" : "rgba(124,92,252,0.08)",
    userBubble: isDark ? "linear-gradient(135deg,#7c5cfc,#a07afd)" : "linear-gradient(135deg,#7c5cfc,#9068f8)",
    aiBubble: isDark ? "#1c1c28" : "#f0eff9",
    inputBg: isDark ? "#1a1a26" : "#f8f7ff",
    sidebarBg: isDark ? "#0e0e18" : "#f0eff9",
  };

  const wrap = {
    fontFamily: "'Sora', 'Nunito', sans-serif",
    background: css.bg,
    color: css.text,
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    position: "relative",
    overflow: "hidden",
  };

  // ── Sidebar ─────────────────────────────────────────────────────────────────
  const Sidebar = () => (
    <>
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 40, backdropFilter: "blur(2px)" }}
        />
      )}
      <div style={{
        position: "fixed", top: 0, left: 0, bottom: 0, width: 260,
        background: css.sidebarBg,
        borderRight: `1px solid ${css.border}`,
        zIndex: 50, padding: "0",
        transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
        transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)",
        display: "flex", flexDirection: "column",
      }}>
        {/* Sidebar header */}
        <div style={{ padding: "20px 20px 16px", borderBottom: `1px solid ${css.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg,#7c5cfc,#c084fc)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: "#fff" }}>N</div>
            <span style={{ fontWeight: 700, fontSize: 18, letterSpacing: "-0.03em" }}>{t.appName}</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} style={{ background: "none", border: "none", color: css.textMuted, cursor: "pointer", padding: 4 }}>
            <Icon name="close" size={18} />
          </button>
        </div>
        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 12px" }}>
          {[
            { id: "home", icon: "home", label: t.home },
            { id: "chat", icon: "chat", label: t.chat },
            { id: "settings", icon: "settings", label: t.settings },
            { id: "about", icon: "info", label: t.about },
          ].map(({ id, icon, label }) => (
            <button
              key={id}
              onClick={() => { setPage(id); setSidebarOpen(false); }}
              style={{
                display: "flex", alignItems: "center", gap: 12,
                width: "100%", padding: "11px 14px", borderRadius: 10,
                background: page === id ? css.accentBg : "none",
                border: "none", color: page === id ? css.accentLight : css.textMuted,
                cursor: "pointer", fontSize: 14, fontWeight: page === id ? 600 : 400,
                marginBottom: 2, transition: "all 0.15s",
                fontFamily: "inherit",
              }}
            >
              <Icon name={icon} size={17} />
              {label}
            </button>
          ))}
          {page === "chat" && messages.length > 0 && (
            <button
              onClick={() => { clearChat(); setSidebarOpen(false); }}
              style={{
                display: "flex", alignItems: "center", gap: 12,
                width: "100%", padding: "11px 14px", borderRadius: 10,
                background: "none", border: "none", color: "#f87171",
                cursor: "pointer", fontSize: 14, fontFamily: "inherit", marginTop: 8,
              }}
            >
              <Icon name="trash" size={17} />
              {t.clearChat}
            </button>
          )}
        </nav>
        {/* Online badge */}
        <div style={{ padding: "14px 20px", borderTop: `1px solid ${css.border}`, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: isOnline ? "#4ade80" : "#f87171", display: "inline-block" }} />
          <span style={{ fontSize: 12, color: css.textMuted }}>{isOnline ? t.online : t.offline}</span>
        </div>
      </div>
    </>
  );

  // ── Navbar ──────────────────────────────────────────────────────────────────
  const Navbar = () => (
    <header style={{
      height: 56, display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 16px", background: css.surface,
      borderBottom: `1px solid ${css.border}`,
      position: "sticky", top: 0, zIndex: 30,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={() => setSidebarOpen(true)} style={{ background: "none", border: "none", color: css.text, cursor: "pointer", padding: 4, display: "flex" }}>
          <Icon name="menu" size={20} />
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg,#7c5cfc,#c084fc)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 14, color: "#fff" }}>N</div>
          <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: "-0.03em" }}>{t.appName}</span>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {page === "chat" && (
          <button onClick={() => { clearChat(); setPage("chat"); }} style={{ background: css.accentBg, border: "none", color: css.accentLight, cursor: "pointer", padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, fontFamily: "inherit" }}>
            <Icon name="plus" size={14} /> {t.newChat}
          </button>
        )}
        <button
          onClick={() => setTheme(isDark ? "light" : "dark")}
          style={{ background: "none", border: "none", color: css.textMuted, cursor: "pointer", padding: 6, display: "flex" }}
        >
          <Icon name={isDark ? "sun" : "moon"} size={18} />
        </button>
      </div>
    </header>
  );

  // ── Home Page ───────────────────────────────────────────────────────────────
  const HomePage = () => (
    <div style={{ flex: 1, overflowY: "auto", padding: "40px 20px 80px", maxWidth: 520, margin: "0 auto", width: "100%" }}>
      {/* Hero */}
      <div style={{ textAlign: "center", marginBottom: 48 }}>
        <div style={{
          width: 80, height: 80, borderRadius: 24, margin: "0 auto 20px",
          background: "linear-gradient(135deg,#7c5cfc,#c084fc,#f472b6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 36, fontWeight: 900, color: "#fff",
          boxShadow: "0 0 40px rgba(124,92,252,0.4)",
        }}>N</div>
        <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.04em", margin: "0 0 10px", lineHeight: 1.1 }}>{t.welcomeTitle}</h1>
        <p style={{ color: css.textMuted, fontSize: 15, lineHeight: 1.6, margin: 0 }}>{t.welcomeBody}</p>
      </div>
      {/* Features */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 40 }}>
        {[t.feature1, t.feature2, t.feature3].map((f, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 14, padding: "14px 18px",
            background: css.surface, borderRadius: 14, border: `1px solid ${css.border}`,
          }}>
            <span style={{ color: "#a78bfa", flexShrink: 0 }}><Icon name="star" size={16} /></span>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{f}</span>
          </div>
        ))}
      </div>
      {/* CTA */}
      <button
        onClick={() => setPage("chat")}
        style={{
          width: "100%", padding: "15px", borderRadius: 14, border: "none",
          background: "linear-gradient(135deg,#7c5cfc,#a07afd)",
          color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer",
          letterSpacing: "-0.01em", fontFamily: "inherit",
          boxShadow: "0 4px 24px rgba(124,92,252,0.35)",
          transition: "transform 0.15s, box-shadow 0.15s",
        }}
        onMouseEnter={e => { e.target.style.transform = "translateY(-1px)"; e.target.style.boxShadow = "0 8px 28px rgba(124,92,252,0.45)"; }}
        onMouseLeave={e => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "0 4px 24px rgba(124,92,252,0.35)"; }}
      >
        {t.startChat} →
      </button>
    </div>
  );

  // ── Chat Page ───────────────────────────────────────────────────────────────
  const ChatPage = () => (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minHeight: 0 }}>
      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 8px" }}>
        {messages.length === 0 ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 8, opacity: 0.5, paddingTop: 60 }}>
            <div style={{ fontSize: 40 }}>✦</div>
            <p style={{ fontSize: 16, fontWeight: 600, color: css.textMuted, margin: 0 }}>{t.noMessages}</p>
            <p style={{ fontSize: 13, color: css.textMuted, margin: 0 }}>{t.noMessagesHint}</p>
          </div>
        ) : (
          <div style={{ maxWidth: 640, margin: "0 auto", display: "flex", flexDirection: "column", gap: 12 }}>
            {messages.map((msg) => (
              <div key={msg.id} style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start", gap: 4 }}>
                <div style={{ fontSize: 11, color: css.textMuted, padding: "0 4px" }}>
                  {msg.role === "user" ? t.you : t.appName} · {fmtTime(msg.ts)}
                </div>
                <div style={{
                  maxWidth: "80%", padding: "10px 14px", borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                  background: msg.role === "user" ? css.userBubble : css.aiBubble,
                  color: msg.role === "user" ? "#fff" : css.text,
                  fontSize: 14, lineHeight: 1.6,
                  boxShadow: msg.role === "user" ? "0 2px 12px rgba(124,92,252,0.3)" : "none",
                  border: msg.role === "assistant" ? `1px solid ${css.border}` : "none",
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                <div style={{ fontSize: 11, color: css.textMuted, padding: "0 4px" }}>{t.typing}…</div>
                <div style={{ padding: "12px 16px", borderRadius: "18px 18px 18px 4px", background: css.aiBubble, border: `1px solid ${css.border}`, display: "flex", gap: 5, alignItems: "center" }}>
                  {[0, 1, 2].map((i) => (
                    <span key={i} style={{
                      width: 7, height: 7, borderRadius: "50%", background: css.accent,
                      display: "inline-block",
                      animation: "bounce 1.2s ease-in-out infinite",
                      animationDelay: `${i * 0.2}s`,
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>
      {/* Input bar */}
      <div style={{ padding: "12px 16px 20px", borderTop: `1px solid ${css.border}`, background: css.surface }}>
        <div style={{ maxWidth: 640, margin: "0 auto", display: "flex", gap: 10, alignItems: "flex-end" }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={t.placeholder}
            rows={1}
            style={{
              flex: 1, padding: "12px 16px", borderRadius: 14,
              background: css.inputBg, border: `1px solid ${css.border}`,
              color: css.text, fontSize: 14, fontFamily: "inherit",
              resize: "none", outline: "none", lineHeight: 1.5,
              maxHeight: 120, overflowY: "auto",
              transition: "border-color 0.15s",
            }}
            onFocus={e => e.target.style.borderColor = css.accent}
            onBlur={e => e.target.style.borderColor = css.border}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isTyping}
            style={{
              width: 44, height: 44, borderRadius: 12, border: "none",
              background: input.trim() && !isTyping ? "linear-gradient(135deg,#7c5cfc,#a07afd)" : css.surface2,
              color: input.trim() && !isTyping ? "#fff" : css.textMuted,
              cursor: input.trim() && !isTyping ? "pointer" : "default",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s", flexShrink: 0,
              boxShadow: input.trim() && !isTyping ? "0 2px 12px rgba(124,92,252,0.4)" : "none",
            }}
          >
            <Icon name="send" size={17} />
          </button>
        </div>
      </div>
    </div>
  );

  // ── Settings Page ───────────────────────────────────────────────────────────
  const SettingsPage = () => (
    <div style={{ flex: 1, overflowY: "auto", padding: "32px 20px", maxWidth: 480, margin: "0 auto", width: "100%" }}>
      <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.04em", marginTop: 0, marginBottom: 24 }}>{t.settingsTitle}</h2>
      {/* Language */}
      <div style={{ background: css.surface, border: `1px solid ${css.border}`, borderRadius: 16, padding: "20px", marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: css.textMuted, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>{t.language}</div>
        <div style={{ display: "flex", gap: 10 }}>
          {["en", "sw"].map((l) => (
            <button key={l} onClick={() => setLang(l)} style={{
              flex: 1, padding: "12px", borderRadius: 10,
              background: lang === l ? css.accentBg : css.surface2,
              border: `2px solid ${lang === l ? css.accent : "transparent"}`,
              color: lang === l ? css.accentLight : css.textMuted,
              cursor: "pointer", fontWeight: 600, fontSize: 14, fontFamily: "inherit",
              transition: "all 0.15s",
            }}>
              {l === "en" ? "🇬🇧 English" : "🇹🇿 Kiswahili"}
            </button>
          ))}
        </div>
      </div>
      {/* Theme */}
      <div style={{ background: css.surface, border: `1px solid ${css.border}`, borderRadius: 16, padding: "20px" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: css.textMuted, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>{t.theme}</div>
        <div style={{ display: "flex", gap: 10 }}>
          {["dark", "light"].map((th) => (
            <button key={th} onClick={() => setTheme(th)} style={{
              flex: 1, padding: "12px", borderRadius: 10,
              background: theme === th ? css.accentBg : css.surface2,
              border: `2px solid ${theme === th ? css.accent : "transparent"}`,
              color: theme === th ? css.accentLight : css.textMuted,
              cursor: "pointer", fontWeight: 600, fontSize: 14, fontFamily: "inherit",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              transition: "all 0.15s",
            }}>
              <Icon name={th === "dark" ? "moon" : "sun"} size={15} />
              {th === "dark" ? t.dark : t.light}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // ── About Page ──────────────────────────────────────────────────────────────
  const AboutPage = () => (
    <div style={{ flex: 1, overflowY: "auto", padding: "40px 20px", maxWidth: 480, margin: "0 auto", width: "100%" }}>
      <div style={{ textAlign: "center", marginBottom: 36 }}>
        <div style={{
          width: 72, height: 72, borderRadius: 22, margin: "0 auto 16px",
          background: "linear-gradient(135deg,#7c5cfc,#c084fc,#f472b6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 32, fontWeight: 900, color: "#fff",
          boxShadow: "0 0 32px rgba(124,92,252,0.35)",
        }}>N</div>
        <h2 style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.04em", margin: "0 0 8px" }}>{t.aboutTitle}</h2>
        <p style={{ color: css.textMuted, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{t.aboutBody}</p>
      </div>
      <div style={{ background: css.surface, border: `1px solid ${css.border}`, borderRadius: 16, padding: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: css.textMuted, fontSize: 13 }}>{t.version}</span>
        <span style={{ fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 20, background: css.accentBg, color: css.accentLight }}>stable</span>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.5; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        textarea::-webkit-scrollbar { width: 4px; }
        textarea::-webkit-scrollbar-track { background: transparent; }
        textarea::-webkit-scrollbar-thumb { background: rgba(124,92,252,0.3); border-radius: 2px; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(124,92,252,0.2); border-radius: 3px; }
      `}</style>
      <div style={wrap}>
        <Sidebar />
        <Navbar />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minHeight: 0 }}>
          {page === "home" && <HomePage />}
          {page === "chat" && <ChatPage />}
          {page === "settings" && <SettingsPage />}
          {page === "about" && <AboutPage />}
        </div>
      </div>
    </>
  );
}
