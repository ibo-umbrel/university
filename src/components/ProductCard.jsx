import { Link } from "react-router";

export default function ProductCard({ product, isFav, onToggleFav }) {
  return (
    <li className="card product" data-id={product.id} data-category={product.category}>
      <Link className="details-link" to={`/products/${product.id}`}>
        <h3>{product.title}</h3>
      </Link>
      <p className="category">{product.category}</p>
      <p className="price">${product.price.toFixed(2)}</p>
      <button type="button" className="fav" onClick={() => onToggleFav(product.id)}>{isFav ? "♥" : "♡"}</button>
    </li>
  );
}
