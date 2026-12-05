import { useState } from "react";


function SearchBar({ onSearch })
{
    const [input, setInput] = useState("");

    function handleSubmit(e)
    {
        e.preventDefault();
        onSearch(input);
    }

    return (
        <form
            id="search-form"
            className="row"
            onSubmit={handleSubmit}
        >
            <input
                type="text"
                id="search"
                placeholder="Search products..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit">Search</button>
        </form>
    );
}

export default SearchBar;