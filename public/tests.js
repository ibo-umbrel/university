// tests.js: what "✓ Check my work" tests in Seminar 1. You don't need to change this file.
window.CHECKER_STORAGE_KEY = "fav-products";
const cards = () => T.$$("#product-list > li");
const titles = () => cards().map((li) => li.querySelector("h3").textContent);
// does this source define a component called `name` itself (instead of importing it)?
const defines = (src, name) => new RegExp(`function\\s+${name}\\b|(const|let|var)\\s+${name}\\s*=`).test(src);
const imports = (src, name, file) => new RegExp(`import\\s+${name}\\s+from\\s+["']\\./components/${file}(\\.jsx)?["']`).test(src);
async function component(name) {
  const path = `/src/components/${name}.jsx`;
  await T.mustFile(path);
  let mod;
  try { mod = await T.load(path); } catch (e) { throw new Error(`${path.slice(1)} has an error: ${e.message}`); }
  T.must(typeof mod.default === "function", `${path.slice(1)} needs "export default function ${name}(...)".`);
  const app = await T.mustFile("/src/App.jsx");
  T.must(!defines(app, name), `App.jsx still defines ${name} itself: delete it there, it now lives in components/${name}.jsx.`);
  T.must(imports(app, name, name), `App.jsx should import it: import ${name} from "./components/${name}.jsx";`);
}
async function toAll() {
  if (T.$("#search") && T.$("#search").value) { await T.type("#search", ""); await T.submit("#search-form"); }
  if (T.$("#category") && T.$("#category").value !== "all") await T.choose("#category", "all");
}

task("Task 1 · The project runs and shows products", async () => {
  const data = await T.api("/products?limit=12");
  await toAll();
  await T.waitFor(() => cards().length === data.products.length, `#product-list should show ${data.products.length} products (found ${cards().length}). Is "npm run dev" running, and did you open http://localhost:5173?`);
  T.must(titles().join("|") === data.products.map((p) => p.title).join("|"), "The cards should be the products from the API, in order.");
});

task("Task 2 · ProductCard lives in src/components/ProductCard.jsx", async () => {
  await T.needDev();
  await component("ProductCard");
  await T.waitFor(() => cards().length > 0 && cards()[0].querySelector("h3") && cards()[0].querySelector(".details") && cards()[0].querySelector(".fav"),
    "The cards should look the same as before: <li class=\"card product\"> with an <h3>, a .details button and a .fav button.");
});

task("Task 3 · All requests live in src/api.js", async () => {
  await T.needDev();
  await T.mustFile("/src/api.js");
  const api = await T.load("/src/api.js");
  for (const f of ["getCategories", "getProducts", "searchProducts", "getProduct"])
    T.must(typeof api[f] === "function", `src/api.js should have a named export: export function ${f}(...)`);
  const cats = await api.getCategories();
  T.must(Array.isArray(cats) && cats.length > 0, "getCategories() should return the array from /products/category-list.");
  const all = await api.getProducts("all");
  T.must(Array.isArray(all) && all.length === 12, "getProducts(\"all\") should return the 12 products (data.products), not the whole answer object.");
  const one = await api.getProducts(cats[1]);
  T.must(Array.isArray(one) && one.length > 0 && one.every((p) => p.category === cats[1]), `getProducts("${cats[1]}") should return the products of that category.`);
  const found = await api.searchProducts("phone");
  T.must(Array.isArray(found) && found.length > 0, "searchProducts(\"phone\") should return an array of products.");
  const p = await api.getProduct(1);
  T.must(p && p.id === 1, "getProduct(1) should return the product object with id 1.");
  let threw = false; try { await api.getProduct(999999); } catch (e) { threw = true; }
  T.must(threw, "getProduct(999999) should throw (404): check res.ok in your helper.");
  const app = await T.mustFile("/src/App.jsx");
  T.must(!/fetch\s*\(/.test(app), "App.jsx still calls fetch(...): use the functions from api.js instead.");
  T.must(/from\s+["']\.\/api(\.js)?["']/.test(app), "App.jsx should import from \"./api.js\".");
});

task("Task 4 · SearchBar, CategorySelect and ProductDetails components", async () => {
  await T.needDev();
  for (const n of ["SearchBar", "CategorySelect", "ProductDetails"]) await component(n);
  const details = await T.code("/src/components/ProductDetails.jsx");
  T.must(!/fetch\s*\(/.test(details), "ProductDetails.jsx should use getProduct from api.js, not fetch.");
  // still works?
  await toAll();
  await T.waitFor(() => cards().length > 0, "Products should still load.");
  const want = await T.api("/products/search?q=phone&limit=12");
  await T.type("#search", "phone"); await T.submit("#search-form");
  T.must(!T.reloaded, "The page tried to reload: call e.preventDefault() in SearchBar's onSubmit.");
  await T.waitFor(() => titles().join("|") === want.products.map((p) => p.title).join("|"), "Searching \"phone\" should still work (SearchBar calls onSearch with the text).");
  await T.type("#search", ""); await T.submit("#search-form");
  await T.waitFor(() => cards().length === 12, "An empty search goes back to all products.");
  const cats = await T.api("/products/category-list");
  await T.choose("#category", cats[2]);
  await T.waitFor(() => cards().length > 0 && cards().every((li) => li.dataset.category === cats[2]), "Choosing a category should still work (CategorySelect calls onChange).");
  await T.choose("#category", "all");
  await T.waitFor(() => cards().length === 12, "\"All\" again shows 12 products.");
  const li = cards()[1]; const p = await T.api("/products/" + li.dataset.id);
  await T.click(li.querySelector(".details"));
  await T.waitFor(() => T.text("#details-title") === p.title, "Details should still open with the product's title.");
  await T.click("#close-details");
  T.must(!T.$("#details"), "Close should still remove the details.");
});

task("Task 5 · useLocalStorage hook (stretch)", async () => {
  await T.needDev();
  await T.mustFile("/src/hooks/useLocalStorage.js");
  const mod = await T.load("/src/hooks/useLocalStorage.js");
  T.must(typeof mod.default === "function", "src/hooks/useLocalStorage.js needs \"export default function useLocalStorage(key, initialValue)\".");
  const app = await T.mustFile("/src/App.jsx");
  T.must(/useLocalStorage\s*\(\s*["']fav-products["']/.test(app), "App.jsx should use it: const [favs, setFavs] = useLocalStorage(\"fav-products\", []);");
  T.must(!/localStorage\./.test(app), "App.jsx shouldn't touch localStorage any more: the hook does it.");
  await T.waitFor(() => cards().length > 0, "Products should load.");
  const btn = () => cards()[0].querySelector(".fav"), id = Number(cards()[0].dataset.id);
  if (btn().textContent === "♥") await T.click(btn());
  const n0 = Number(T.text("#fav-count"));
  await T.click(btn());
  await T.tick(60);
  let saved; try { saved = JSON.parse(localStorage.getItem("fav-products")); } catch (e) {}
  T.must(Number(T.text("#fav-count")) === n0 + 1 && Array.isArray(saved) && saved.includes(id), "Clicking ♡ should add the id to localStorage \"fav-products\" (the hook's useEffect saves it).");
  await T.click(btn());
});

task("Task 6 · The built version works (stretch)", async () => {
  if (await T.isDev()) throw new Error("Now stop the dev server (Ctrl+C), run npm run build, then npm run preview, open http://localhost:4173 and press Check again.");
  await T.waitFor(() => cards().length === 12, "The built app should show 12 products.");
});
