
import { useState, useEffect } from "react";
import { getCategories, getProducts, searchProducts } from "../api.js";
import ProductCard from "../components/ProductCard.jsx";
import SearchBar from "../components/SearchBar.jsx";
import CategorySelect from "../components/CategorySelect.jsx";

function HomePage({ favs, onToggleFav })
{
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [category, setCategory] = useState("all");
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() =>
    {
        const loadCategories = async () =>
        {
            try
            {
                const list = await getCategories();
                setCategories(list);
            }
            catch (err)
            {
                setError(true);
            }
        };

        loadCategories();
    }, []);

    useEffect(() =>
    {
        const loadProducts = async () =>
        {
            setLoading(true);
            setError(false);
            try
            {
                const list = query ? await searchProducts(query) : await getProducts(category);
                setProducts(list);
            }
            catch (err)
            {
                setError(true);
            }
            setLoading(false);
        };
        loadProducts();
    }, [category, query, reloadCount]);

    const handleCategory = (newCategory) =>
    {
        setCategory(newCategory);
        setQuery("");
    };

    const handleSearch = (newQuery) =>
    {
        setQuery(newQuery);
        setCategory("all");
    };

    const toggleFav = (productId) =>
    {
        onToggleFav(productId);
    };

    return (
        <>
            <section className="box">
                <div className="row">
                    <CategorySelect
                        categories={categories}
                        value={category}
                        onChange={handleCategory}
                    />
                    <SearchBar onSearch={handleSearch} />
                </div>
            </section>

            {loading && <p id="loading">Loading…</p>}
            {!loading && error && (
                <div className="row">
                    <p id="error">Could not load products.</p>
                    <button
                        id="retry"
                        type="button"
                        onClick={() => setReloadCount(reloadCount + 1)}
                    >
                        Try again
                    </button>
                </div>
            )}
            {!loading && !error && products.length === 0 && (
                <p id="empty">No products found.</p>
            )}
            {!loading && !error && (
                <ul
                    id="product-list"
                    className="grid-list"
                >
                    {products.map((p) => (
                        <ProductCard
                            key={p.id}
                            product={p}
                            isFav={favs.includes(p.id)}
                            onToggleFav={toggleFav}
                        />
                    ))}
                </ul>
            )}
        </>
    )
}


export default HomePage;