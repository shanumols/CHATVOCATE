import { useState } from "react";

const FAQS = [
  {
    q: "What is Chatvocate?",
    a: "Chatvocate is an AI assistant that answers questions about the Indian Penal Code using only the IPC document it has been given.",
  },
  {
    q: "Does it give legal advice?",
    a: "No. It gives legal information from the document. For advice about a real situation, please talk to a qualified lawyer.",
  },
  {
    q: "Is the IPC still the current law?",
    a: "The IPC was replaced by the Bharatiya Nyaya Sanhita (BNS) from 1 July 2024. This assistant explains the historical IPC text from the PDF.",
  },
  {
    q: "What if the answer is not in the document?",
    a: "Chatvocate will say it could not find the answer in the IPC document instead of guessing.",
  },
  {
    q: "How does it find the right sections?",
    a: "Every IPC section is stored as numbers (embeddings) in a vector database. Your question is converted the same way, and the closest sections are retrieved and given to the AI to write the answer.",
  },
  {
    q: "Does it remember my earlier questions?",
    a: "Yes. Each conversation is saved, so follow-ups like 'What is its punishment?' work. Press 'New chat' to start fresh.",
  },
];

function About({ onStart }) {
  const [open, setOpen] = useState(0); // which FAQ is open

  return (
    <div className="about">
      <div className="hero">
        <h2>Your Indian Penal Code expert, in plain English</h2>
        <p>
          Ask about sections, legal terms or everyday scenarios. Every answer comes from the IPC
          document, with the section number and page shown.
        </p>
        <button className="ask-btn" onClick={onStart}>
          Start chatting
        </button>
      </div>

      <div className="card-grid">
        <div className="side-card">
          <h4>Who can use it?</h4>
          <ul>
            <li>Law students</li>
            <li>Beginners curious about the law</li>
            <li>Researchers and writers</li>
            <li>Anyone who wants to read a section quickly</li>
          </ul>
        </div>

        <div className="side-card">
          <h4>How to use it</h4>
          <ol>
            <li>Type a question or tap an example.</li>
            <li>Read the answer and its section and page.</li>
            <li>Ask a follow-up question.</li>
            <li>Open "IPC Sections" to read the full text.</li>
          </ol>
        </div>

        <div className="side-card">
          <h4>Core features</h4>
          <ul>
            <li>Answers grounded in the IPC document</li>
            <li>Section and page references</li>
            <li>Follow-up question memory</li>
            <li>Searchable section browser</li>
          </ul>
        </div>

        <div className="side-card">
          <h4>Benefits</h4>
          <ul>
            <li>Saves time searching a long PDF</li>
            <li>Simple English explanations</li>
            <li>No made-up sections</li>
            <li>Chat history is saved</li>
          </ul>
        </div>
      </div>

      <h3 className="faq-title">Frequently asked questions</h3>
      <div className="faq">
        {FAQS.map((item, i) => (
          <div key={i} className="faq-item">
            <div className="faq-q" onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{item.q}</span>
              <span>{open === i ? "−" : "+"}</span>
            </div>
            {open === i && <div className="faq-a">{item.a}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default About;