export default function CategorySelect({ categories, value, onChange }) {
  return (
    <select id="category" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="all">All</option>
      {categories.map((c) => (
        <option key={c} value={c}>{c}</option>
      ))}
    </select>
  );
}
