# Seminar 1 · From one big file to a real project (Vite)

Today you turn the Week 10 product browser into a real project: one component per file,
all server requests in one file, and a production build.

## Start

1. Open this folder in VS Code (**File → Open Folder**).
2. Open the terminal in VS Code (**Ctrl+`**) and run:
   ```
   npm install
   npm run dev
   ```
3. Open **http://localhost:5173** in the browser. Keep the terminal open: closing it stops the app.
4. Press **✓ Check my work** (bottom right) after each task.

Save a file and the browser updates by itself. Errors show in the browser and in the terminal.
No internet or dummyjson.com down? Open **http://localhost:5173/?offline**.

## Warm-up (5 min, not checked)

In a different folder, create an empty project yourself, look at the files, then delete it:
```
npm create vite@latest my-first-app -- --template react
cd my-first-app
npm install
npm run dev
```

## Task 1 · Run the project
Run `npm install` and `npm run dev`, open http://localhost:5173. The products should show.

## Task 2 · ProductCard in its own file
- Create the folder `src/components` and the file `src/components/ProductCard.jsx`.
- Move the `ProductCard` function there and write `export default` in front of it.
- In `App.jsx`, delete the old function and add at the top:
  `import ProductCard from "./components/ProductCard.jsx";`

## Task 3 · All requests in `src/api.js`
Create `src/api.js` with the `API` constant, the `getJSON` helper and four **named** exports:

| Function | Request | Returns |
|---|---|---|
| `getCategories()` | `/products/category-list` | the array of category names |
| `getProducts(category)` | `/products?limit=12`, or `/products/category/{category}?limit=12` | the array `data.products` |
| `searchProducts(query)` | `/products/search?q={query}&limit=12` (use `encodeURIComponent`) | the array `data.products` |
| `getProduct(id)` | `/products/{id}` | the product object (throws on 404) |

Then `App.jsx` and the components use these functions and never call `fetch` themselves:
`import { getCategories, getProducts, searchProducts } from "./api.js";`

## Task 4 · More components
Move each of these into `src/components/` with `export default`:
- `SearchBar.jsx`: the search form. It keeps its own text in state and calls a prop `onSearch(text)` on submit.
- `CategorySelect.jsx`: the `<select>`. Props: `categories`, `value`, `onChange(value)`.
- `ProductDetails.jsx`: the details box. It imports `getProduct` from `"../api.js"` (two dots: one folder up).

Everything must still work: search, category, details, favourites.

## Task 5 (stretch) · Your own hook
Create `src/hooks/useLocalStorage.js`: `export default function useLocalStorage(key, initialValue)`.
It works like `useState`, but reads the starting value from localStorage and saves every change (useEffect).
In `App.jsx`: `const [favs, setFavs] = useLocalStorage("fav-products", []);`, and remove the old localStorage code.

## Task 6 (stretch) · Build it
Stop the dev server (**Ctrl+C**), then:
```
npm run build
npm run preview
```
Open **http://localhost:4173** and press Check. Look inside the new `dist/` folder: this is what you would upload to a web host.
