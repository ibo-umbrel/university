


function CategorySelect({ categories, selectedId, onChange })
{
    return (
        <select
            id="category"
            value={selectedId}
            onChange={(e) => onChange(e.target.value)}
        >
            <option value="all">All</option>
            {categories.map((c) => (
                <option key={c} value={c}>
                    {c}
                </option>
            ))}
        </select>
    );
}


export default CategorySelect;