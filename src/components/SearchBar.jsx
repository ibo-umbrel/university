import { useState } from "react";

// Owns the text in the box; tells the parent only when the form is submitted.
export default function SearchBar({ onSearch }) {
  const [text, setText] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(text.trim());
  }

  return (
    <form id="search-form" className="row" onSubmit={handleSubmit}>
      <input id="search" placeholder="Search products" value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit">Search</button>
    </form>
  );
}
