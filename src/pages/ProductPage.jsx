import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { getProduct } from "../api.js";


function ProductPage()
{
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() =>
    {
        let ignore = false; // ignore a late answer if the id changed meanwhile
        const loadProduct = async () =>
        {
            setProduct(null);
            setError(null);
            try
            {
                const data = await getProduct(id);
                if (!ignore)
                {
                    setProduct(data);
                }
            }
            catch (err)
            {
                if (!ignore)
                {
                    setError(err);
                }
            }
        };
        loadProduct();
        return () =>
        {
            ignore = true;
        };
    }, [id]);

    return (
        <section className="box">
            {!product && !error && <p id="loading">Loading…</p>}
            {error && (
                <p id="error">
                    {error.status === 404 ? "Product not found." : "Could not load this product."}
                </p>
            )}
            {product && (
                <>
                    <h2 id="details-title">{product.title}</h2>
                    <p id="details-description">{product.description}</p>
                    <p id="details-stock">In stock: {product.stock}</p>
                </>
            )}
            <Link id="back" to="/">← Back to products</Link>
        </section>
    );
};


export default ProductPage;
