


function ProductCard({ product, onDetails, isFav, onToggleFav }) {
    return (
        <li
            className="card product"
            data-id={product.id}
            data-category={product.category}
        >
            <h3>{product.title}</h3>
            <p className="category">{product.category}</p>
            <p className="price">${product.price.toFixed(2)}</p>
            <div className="row">
                <button
                    type="button"
                    className="details"
                    onClick={() => onDetails(product.id)}
                >
                    Details
                </button>
            </div>
            <button
                type="button"
                className="fav"
                onClick={() => onToggleFav(product.id)}
            >
                {isFav ? "♥" : "♡"}
            </button>
        </li>
    );
}


export default ProductCard;