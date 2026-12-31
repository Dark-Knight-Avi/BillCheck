import { createRoot } from "react-dom/client";
import "./style.css";

const messages = {
  name: "BillCheck",
  description: "Check khata settlements and track dues for shops and suppliers.",
  status: import.meta.env.MODE === "private" ? "Private access confirmed" : "Demo: made-up data only",
};

createRoot(document.getElementById("root")!).render(
  <main>
    <svg aria-hidden="true" width="64" height="64" viewBox="0 0 64 64">
      <rect x="9" y="5" width="46" height="54" rx="7" fill="currentColor" />
      <path d="M18 5v54" stroke="#83b6a5" strokeWidth="2" />
      <path d="m26 32 7 7 13-15" fill="none" stroke="#ffda89"
        strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <h1>{messages.name}</h1>
    <p>{messages.description}</p>
    <strong>{messages.status}</strong>
  </main>,
);
