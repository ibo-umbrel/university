# Seminar 2 · Pages and addresses with React Router

This project is the Seminar 1 solution. Today it gets real pages with their own addresses:
`/` (products), `/products/7` (one product), `/favorites`, and a "not found" page.

## Start

```
npm install
npm install react-router
npm run dev
```
Open **http://localhost:5173**. Press **✓ Check my work** after each task.
No internet? Open **http://localhost:5173/?offline**.

Import everything from `"react-router"`:
`import { BrowserRouter, Routes, Route, Link, NavLink, useParams } from "react-router";`

## Task 1 · Router, header links, home page
- `main.jsx`: wrap `<App />` in `<BrowserRouter> … </BrowserRouter>`.
- Create `src/pages/HomePage.jsx`: move the category select, search and product list from `App.jsx` into it.
  Favourites stay in `App` (the header needs the count) and come in as props: `favs`, `onToggleFav`.
- Create `src/components/Header.jsx`: the header with `<nav id="main-nav">` and two `NavLink`s:
  `to="/"` (Products) and `to="/favorites"` (Favourites, with `<b id="fav-count">` inside).
- `App.jsx`: `<Header />`, then `<Routes>` with `<Route path="/" element={<HomePage … />} />`.

## Task 2 · Not found
`src/pages/NotFoundPage.jsx`: `<section id="not-found">` with a short message and a `<Link to="/">`.
Route: `<Route path="*" element={<NotFoundPage />} />`. Try http://localhost:5173/abc.

## Task 3 · Product page
`src/pages/ProductPage.jsx` at `<Route path="/products/:id" element={<ProductPage />} />`.
- `const { id } = useParams();` then load it with `getProduct(id)` in a `useEffect` with `[id]`.
- While loading: `<p id="loading">`. Then `#details-title`, `#details-description`, `#details-stock` ("In stock: 5"),
  as in Week 10.
- 404: `<p id="error">Product not found.</p>` (the error from `api.js` has `err.status`).
- A `<Link id="back" to="/">← Back to products</Link>`.
Try http://localhost:5173/products/3 and /products/99999.

## Task 4 · Cards link to their page
In `ProductCard.jsx`, wrap the `<h3>` in `<Link to={`/products/${product.id}`}>` and delete the Details button.
Delete `ProductDetails.jsx` and the `selectedId` state: the product page replaces them.

## Task 5 (stretch) · Favourites page
`src/pages/FavoritesPage.jsx` at `/favorites`, with props `favs` and `onToggleFav`.
Load every favourite with `Promise.all(favs.map((id) => getProduct(id)))` and show them in
`<ul id="fav-list">` using `ProductCard`. No favourites: `<p id="fav-empty">No favourites yet.</p>`.

## Task 6 (stretch) · Build it
`npm run build`, then `npm run preview`, open http://localhost:4173 and press Check.
Then type http://localhost:4173/products/2 in the address bar and press Enter: it should still work.
