// =============================================================
// Seminar 1 · From one big file to a real project
// Everything is in this one file now (it is the Week 10 product browser).
// Your job: split it into files. See TASKS.md.
// =============================================================
import { useEffect, useState } from "react";
import { getCategories, getProducts, searchProducts } from "./api";
import useLocalStorage from "./hooks/useLocalStorage";
import ProductCard from "./components/ProductCard";
import ProductDetails from "./components/ProductDetails";
import SearchBar from "./components/SearchBar";
import CategorySelect from "./components/CategorySelect";




export default function App()
{
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [category, setCategory] = useState("all");
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [reloadCount, setReloadCount] = useState(0);
    const [selectedId, setSelectedId] = useState(null);
    const [favs, setFavs] = useLocalStorage("fav-products", []);

    // Categories once, when the app opens
    useEffect(() =>
    {
        getCategories()
            .then(setCategories)
            .catch(() => setCategories([]));
    }, []);

    // The product list depends on category, query and retries
    useEffect(() =>
    {
        let ignore = false;
        setLoading(true);
        setError(false);
        const promise = query
            ? searchProducts(query)
            : getProducts(category);
        promise
            .then((data) =>
            {
                if (!ignore)
                {
                    setProducts(data);
                    setLoading(false);
                }
            })
            .catch((err) =>
            {
                console.error(err);
                if (!ignore)
                {
                    setError(true);
                    setLoading(false);
                }
            });
        return () =>
        {
            ignore = true;
        }; // a newer request replaces this one
    }, [category, query, reloadCount]);

    // Save favourites whenever they change
    function toggleFav(id)
    {
        setFavs(
            favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id],
        );
    }

    return (
        <>
            <header className="top">
                <div>
                    <h1>Product shop</h1>
                    <p>
                        Data from dummyjson.com · Favourites:{" "}
                        <b id="fav-count">{favs.length}</b>
                    </p>
                </div>
            </header>
            <main>
                <section className="box">
                    <div className="row">
                        <CategorySelect
                            categories={categories}
                            selectedId={category}
                            onChange={setCategory}
                        />
                        <SearchBar
                            onSearch={setQuery}
                        />
                    </div>
                </section>

                {selectedId !== null && (
                    <ProductDetails
                        id={selectedId}
                        onClose={() => setSelectedId(null)}
                    />
                )}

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
                                onDetails={setSelectedId}
                                isFav={favs.includes(p.id)}
                                onToggleFav={toggleFav}
                            />
                        ))}
                    </ul>
                )}
            </main>
        </>
    );
}
