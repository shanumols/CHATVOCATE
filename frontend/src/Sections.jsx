import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:8000/api";

function Sections({ onAsk }) {
  const [sections, setSections] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null); // the section being read
  const [error, setError] = useState(false);

  // load the list of all sections once
  useEffect(() => {
    axios
      .get(API + "/sections/")
      .then((res) => setSections(res.data))
      .catch(() => setError(true));
  }, []);

  // filter by number or title as the user types
  const word = search.trim().toLowerCase();
  const filtered = sections.filter(
    (s) => s.section.toLowerCase().startsWith(word) || s.title.toLowerCase().includes(word)
  );

  function openSection(sec) {
    axios
      .get(API + "/sections/" + sec + "/")
      .then((res) => setSelected(res.data))
      .catch(() => {});
  }

  return (
    <div className="main">
      <div className="chat-area">
        <input
          className="search-box"
          placeholder="Search by section number or title (e.g., 302 or theft)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="section-list">
          {error && <p className="note">Could not load sections. Is the backend running?</p>}
          {!error && sections.length === 0 && <p className="note">Loading sections...</p>}
          {sections.length > 0 && filtered.length === 0 && (
            <p className="note">No section matches "{search}".</p>
          )}

          {filtered.map((s) => (
            <div
              key={s.section}
              className={selected && selected.section === s.section ? "section-item selected" : "section-item"}
              onClick={() => openSection(s.section)}
            >
              <span className="sec-no">{s.section}</span>
              <span className="sec-title">{s.title}</span>
              <span className="sec-page">p. {s.pages}</span>
            </div>
          ))}
        </div>
        <p className="count">
          Showing {filtered.length} of {sections.length} sections
        </p>
      </div>

      <aside className="sidebar wide">
        <div className="side-card">
          {!selected && <p>Click any section on the left to read its full text here.</p>}

          {selected && (
            <div>
              <h4>
                Section {selected.section}: {selected.title}
              </h4>
              <p className="sec-page">PDF page(s): {selected.pages}</p>
              <div className="section-text">{selected.text}</div>
              <button
                className="ask-btn"
                onClick={() => onAsk("Explain Section " + selected.section + " in simple words")}
              >
                Ask Chatvocate to explain this
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

export default Sections;