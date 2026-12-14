// import { useState, useEffect, useRef } from "react";
// import axios from "axios";
// import "./App.css";

// // Address of our Django backend
// const API = "http://localhost:8000/api";

// // Each browser gets its own session id, saved in localStorage.
// // The backend uses it to find this user's old messages.
// function getSessionId() {
//   let id = localStorage.getItem("chatvocate_session");
//   if (!id) {
//     id = "user_" + Math.random().toString(36).slice(2);
//     localStorage.setItem("chatvocate_session", id);
//   }
//   return id;
// }
// const SESSION_ID = getSessionId();

// // Turns the sources list into a short line like "Section 302 (page 120)"
// function getSourceText(msg) {
//   if (!msg.sources) return "";
//   // don't show sources when the bot says it found nothing
//   if (msg.content.includes("could not find")) return "";

//   const shown = [];
//   msg.sources.slice(0, 3).forEach((s) => {
//     const text = "Section " + s.section + " (page " + s.pages + ")";
//     if (!shown.includes(text)) shown.push(text);
//   });
//   return shown.join("  |  ");
// }

// function App() {
//   const [messages, setMessages] = useState([]); // all chat messages
//   const [input, setInput] = useState("");       // text in the box
//   const [loading, setLoading] = useState(false); // waiting for answer?
//   const bottomRef = useRef(null);

//   // When the page opens, load this user's old chat from MySQL
//   useEffect(() => {
//     axios
//       .get(API + "/history/" + SESSION_ID + "/")
//       .then((res) => setMessages(res.data))
//       .catch(() => {});
//   }, []);

//   // Whenever messages change, scroll to the newest one
//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages, loading]);

//   async function sendMessage() {
//     const text = input.trim();
//     if (text === "" || loading) return;

//     // show the user's message right away
//     setMessages((prev) => [...prev, { role: "user", content: text }]);
//     setInput("");
//     setLoading(true);

//     try {
//       const res = await axios.post(API + "/chat/", {
//         session_id: SESSION_ID,
//         message: text,
//       });
//       setMessages((prev) => [
//         ...prev,
//         { role: "assistant", content: res.data.answer, sources: res.data.sources },
//       ]);
//     } catch (error) {
//       setMessages((prev) => [
//         ...prev,
//         {
//           role: "assistant",
//           content: "Sorry, something went wrong. Please check that the backend server is running.",
//         },
//       ]);
//     }

//     setLoading(false);
//   }

//   // Enter sends the message, Shift+Enter makes a new line
//   function handleKey(e) {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       sendMessage();
//     }
//   }

//   return (
//     <div className="page">
//       <div className="app">
//         <header className="header">
//           <div>
//             <h1>Chatvocate</h1>
//             <p>IPC Legal Assistant</p>
//           </div>
//           <nav>
//             <span>About</span>
//             <span>IPC Sections</span>
//           </nav>
//         </header>

//         <div className="main">
//           <div className="chat-area">
//             <div className="chat-box">
//               <div className="msg bot">
//                 Hello! I am Chatvocate, your Indian Penal Code expert. Ask me about
//                 sections, legal terms, or scenarios and I'll find relevant details
//                 from the IPC for you.
//               </div>

//               {messages.map((m, index) => (
//                 <div key={index} className={m.role === "user" ? "msg user" : "msg bot"}>
//                   <b>{m.role === "user" ? "User: " : "Chatvocate: "}</b>
//                   <span className="text">{m.content}</span>
//                   {getSourceText(m) && (
//                     <div className="sources">Sources: {getSourceText(m)}</div>
//                   )}
//                 </div>
//               ))}

//               {loading && <div className="msg bot">Chatvocate is thinking...</div>}
//               <div ref={bottomRef}></div>
//             </div>

//             <div className="input-row">
//               <textarea
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//                 onKeyDown={handleKey}
//                 placeholder="Ask about the Indian Penal Code (e.g., 'Section 378' or 'definition of theft')..."
//               />
//               <button onClick={sendMessage} disabled={loading}>
//                 Send
//               </button>
//             </div>
//           </div>

//           <aside className="sidebar">
//             <div className="side-card">
//               <h4>How It Works</h4>
//               <ol>
//                 <li><b>Type</b> your question or search term.</li>
//                 <li>Chatvocate retrieves relevant sections from the IPC database.</li>
//                 <li>The answer is generated <i>only</i> from the retrieved IPC text.</li>
//                 <li>Check the section and page shown under each answer.</li>
//               </ol>
//             </div>
//             <div className="side-card">
//               <h4>Source Data</h4>
//               <p>IPC text taken from the provided legislative PDF.</p>
//             </div>
//           </aside>
//         </div>

//         <footer>© 2026 Chatvocate. Legal information, not legal advice.</footer>
//       </div>
//     </div>
//   );
// }

// export default App;




import { useState } from "react";
import Chat from "./Chat";
import Sections from "./Sections";
import About from "./About";
import "./App.css";

function App() {
  // which page is showing: "chat", "sections" or "about"
  const [page, setPage] = useState("chat");

  // used when another page wants the chatbot to answer a question
  const [prefill, setPrefill] = useState({ text: "", id: 0 });

  function askChatbot(question) {
    setPrefill({ text: question, id: Date.now() });
    setPage("chat");
  }

  return (
    <div className="page">
      <div className="app">
        <header className="header">
          <div className="brand" onClick={() => setPage("chat")}>
            <h1>Chatvocate</h1>
            <p>IPC Legal Assistant</p>
          </div>
          <nav>
            <button className={page === "chat" ? "active" : ""} onClick={() => setPage("chat")}>
              Chat
            </button>
            <button className={page === "sections" ? "active" : ""} onClick={() => setPage("sections")}>
              IPC Sections
            </button>
            <button className={page === "about" ? "active" : ""} onClick={() => setPage("about")}>
              About
            </button>
          </nav>
        </header>

        {/* All pages stay loaded, we only hide the ones not in use.
            This way your chat is not lost when you visit another page. */}
        <div className={page === "chat" ? "" : "hidden"}>
          <Chat prefill={prefill} />
        </div>
        <div className={page === "sections" ? "" : "hidden"}>
          <Sections onAsk={askChatbot} />
        </div>
        <div className={page === "about" ? "" : "hidden"}>
          <About onStart={() => setPage("chat")} />
        </div>

        <footer>© 2026 Chatvocate. Legal information, not legal advice.</footer>
      </div>
    </div>
  );
}

export default App;