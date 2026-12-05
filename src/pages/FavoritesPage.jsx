import { useState, useEffect } from "react";
import { getProduct } from "../api.js";
import ProductCard from "../components/ProductCard.jsx";


function FavoritesPage({ favs, onToggleFav })
{
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() =>
    {
        let ignore = false;
        const loadFavorites = async () =>
        {
            setLoading(true);
            setError(false);
            try
            {
                const list = await Promise.all(favs.map((id) => getProduct(id)));
                if (!ignore)
                {
                    setProducts(list);
                }
            }
            catch (err)
            {
                if (!ignore)
                {
                    setError(true);
                }
            }
            if (!ignore)
            {
                setLoading(false);
            }
        };
        loadFavorites();
        return () =>
        {
            ignore = true;
        };
    }, [favs]);

    if (favs.length === 0)
    {
        return <p id="fav-empty">No favourites yet.</p>;
    }

    return (
        <>
            {loading && <p id="loading">Loading…</p>}
            {!loading && error && <p id="error">Could not load favourites.</p>}
            {!loading && !error && (
                <ul id="fav-list" className="grid-list">
                    {products.map((p) => (
                        <ProductCard
                            key={p.id}
                            product={p}
                            isFav={favs.includes(p.id)}
                            onToggleFav={onToggleFav}
                        />
                    ))}
                </ul>
            )}
        </>
    );
}


export default FavoritesPage;
