import { useState, useEffect, useRef } from "react";
import axios from "axios";

const API = "http://localhost:8000/api";

// Questions the user can click instead of typing
const EXAMPLES = [
  "What is Section 302?",
  "Definition of theft",
  "Punishment for cheating",
  "What is the right of private defence?",
];

function makeSessionId() {
  return "user_" + Math.random().toString(36).slice(2);
}

function getSessionId() {
  let id = localStorage.getItem("chatvocate_session");
  if (!id) {
    id = makeSessionId();
    localStorage.setItem("chatvocate_session", id);
  }
  return id;
}

function getSourceText(msg) {
  if (!msg.sources) return "";
  if (msg.content.includes("could not find")) return "";

  const shown = [];
  msg.sources.slice(0, 3).forEach((s) => {
    const text = "Section " + s.section + " (page " + s.pages + ")";
    if (!shown.includes(text)) shown.push(text);
  });
  return shown.join("  |  ");
}

function Chat({ prefill }) {
  const [sessionId, setSessionId] = useState(getSessionId());
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(-1); // which message was just copied
  const bottomRef = useRef(null);

  // load old messages for this session
  useEffect(() => {
    axios
      .get(API + "/history/" + sessionId + "/")
      .then((res) => setMessages(res.data))
      .catch(() => {});
  }, [sessionId]);

  // scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // if the Sections page asked a question, send it automatically
  useEffect(() => {
    if (prefill.text !== "") {
      sendMessage(prefill.text);
    }
  }, [prefill]);

  async function sendMessage(question) {
    const text = question.trim();
    if (text === "" || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post(API + "/chat/", {
        session_id: sessionId,
        message: text,
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.answer, sources: res.data.sources },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please check that the backend server is running.",
        },
      ]);
    }

    setLoading(false);
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  // start a fresh conversation (new session id = empty memory)
  function newChat() {
    const id = makeSessionId();
    localStorage.setItem("chatvocate_session", id);
    setSessionId(id);
    setMessages([]);
  }

  function copyAnswer(text, index) {
    navigator.clipboard.writeText(text);
    setCopied(index);
    setTimeout(() => setCopied(-1), 1500);
  }

  return (
    <div className="main">
      <div className="chat-area">
        <div className="chat-top">
          <span>Ask anything about the Indian Penal Code</span>
          <button className="small-btn" onClick={newChat}>
            + New chat
          </button>
        </div>

        <div className="chat-box">
          <div className="msg bot">
            Hello! I am Chatvocate, your Indian Penal Code expert. Ask me about
            sections, legal terms, or scenarios and I'll find relevant details
            from the IPC for you.
          </div>

          {messages.map((m, index) => (
            <div key={index} className={m.role === "user" ? "msg user" : "msg bot"}>
              <b>{m.role === "user" ? "User: " : "Chatvocate: "}</b>
              <span className="text">{m.content}</span>
              {getSourceText(m) && <div className="sources">Sources: {getSourceText(m)}</div>}
              {m.role === "assistant" && m.sources && (
                <button className="copy-btn" onClick={() => copyAnswer(m.content, index)}>
                  {copied === index ? "Copied ✓" : "Copy"}
                </button>
              )}
            </div>
          ))}

          {loading && (
            <div className="msg bot typing">
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}
          <div ref={bottomRef}></div>
        </div>

        <div className="chips">
          <span>Try asking:</span>
          {EXAMPLES.map((q) => (
            <button key={q} className="chip" onClick={() => sendMessage(q)} disabled={loading}>
              {q}
            </button>
          ))}
        </div>

        <div className="input-row">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask about the Indian Penal Code (e.g., 'Section 378' or 'definition of theft')..."
          />
          <button onClick={() => sendMessage(input)} disabled={loading}>
            Send
          </button>
        </div>
      </div>

      <aside className="sidebar">
        <div className="side-card">
          <h4>How It Works</h4>
          <ol>
            <li><b>Type</b> your question or search term.</li>
            <li>Chatvocate retrieves relevant sections from the IPC database.</li>
            <li>The answer is generated <i>only</i> from the retrieved IPC text.</li>
            <li>Check the section and page shown under each answer.</li>
          </ol>
        </div>
        <div className="side-card">
          <h4>Source Data</h4>
          <p>IPC text taken from the provided legislative PDF.</p>
        </div>
      </aside>
    </div>
  );
}

export default Chat;