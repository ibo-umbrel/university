import { useEffect, useState } from "react";
import { getProduct } from "../api";


function ProductDetails({ id, onClose }) {
    const [product, setProduct] = useState(null);
    const [error, setError] = useState(false);
    useEffect(() => {
        let ignore = false; // ignore a late answer if the id changed meanwhile
        setProduct(null);
        setError(false);
        getProduct(id)
            .then((data) =>
            {
                if (!ignore) setProduct(data);
            })
            .catch((err) =>
            {
                console.error(err);
                if (!ignore) setError(true);
            });
        return () => {
            ignore = true;
        };
    }, [id]);
    return (
        <section
            id="details"
            className="box"
        >
            {error && <p className="error">Could not load this product.</p>}
            {!product && !error && <p>Loading details…</p>}
            {product && (
                <>
                    <h2 id="details-title">{product.title}</h2>
                    <p id="details-description">{product.description}</p>
                    <p id="details-stock">In stock: {product.stock}</p>
                    <p id="details-reviews">{product.reviews.length} reviews</p>
                </>
            )}
            <button
                id="close-details"
                type="button"
                onClick={onClose}
            >
                Close
            </button>
        </section>
    );
}


export default ProductDetails;