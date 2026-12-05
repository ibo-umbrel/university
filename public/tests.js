// tests.js: what "✓ Check my work" tests in Seminar 2 (React Router). You don't need to change this file.
window.CHECKER_STORAGE_KEY = "fav-products";
const cards = () => T.$$("#product-list > li");
const favCards = () => T.$$("#fav-list > li");
const path = () => location.pathname;
const slow = (real) => (...a) => new Promise((r) => setTimeout(() => r(real(...a)), 900));

// A plain <a href> reloads the whole page, which stops the checker. Remember that we were clicking a link:
const RELOAD_FLAG = "ck-clicking-link";
if (sessionStorage.getItem(RELOAD_FLAG)) {
  sessionStorage.removeItem(RELOAD_FLAG);
  addEventListener("DOMContentLoaded", () => setTimeout(() => {
    const b = document.createElement("div"); b.id = "ck-link-banner";
    b.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:10000;background:#8a1c12;color:#fff;font:600 15px system-ui,sans-serif;padding:10px 16px;text-align:center";
    b.textContent = "Clicking a link reloaded the whole page. Use <Link to=\"…\"> or <NavLink to=\"…\"> from react-router instead of <a href=\"…\">.";
    document.body.appendChild(b);
  }, 300));
}
async function clickLink(el, what) {
  if (!el) throw new Error(what + " not found on the page.");
  sessionStorage.setItem(RELOAD_FLAG, "1");
  el.click(); await T.tick(80);
  sessionStorage.removeItem(RELOAD_FLAG);
}
async function page(file) {
  const p = `/src/pages/${file}.jsx`;
  await T.mustFile(p);
  const mod = await T.load(p).catch((e) => { throw new Error(`${p.slice(1)} has an error: ${e.message}`); });
  T.must(typeof mod.default === "function", `${p.slice(1)} needs "export default function ${file}(...)".`);
}
async function home() {
  await T.go("/");
  await T.waitFor(() => cards().length > 0, "The home page (/) should show the product list.");
}

task("Task 1 · Router set up: header links and the home page", async () => {
  if (await T.isDev()) {
    const main = await T.mustFile("/src/main.jsx");
    T.must(/import\s*\{[^}]*BrowserRouter[^}]*\}\s*from\s*["']react-router["']/.test(main), "main.jsx should import { BrowserRouter } from \"react-router\" (did you run npm install react-router?).");
    T.must(/<BrowserRouter>[\s\S]*<App\s*\/>[\s\S]*<\/BrowserRouter>/.test(main), "main.jsx should wrap <App /> in <BrowserRouter> … </BrowserRouter>.");
    await page("HomePage");
    const app = await T.mustFile("/src/App.jsx");
    T.must(/<Routes>/.test(app) && /path=["']\/["']/.test(app), "App.jsx should have <Routes> with <Route path=\"/\" element={<HomePage … />} />.");
  }
  await home();
  const nav = T.$("#main-nav");
  T.must(nav, "Missing <nav id=\"main-nav\"> in the header.");
  const toHome = nav.querySelector('a[href="/"]'), toFav = nav.querySelector('a[href="/favorites"]');
  T.must(toHome && toFav, "#main-nav needs two links: to \"/\" and to \"/favorites\".");
  T.must(T.$("#main-nav #fav-count"), "Put <b id=\"fav-count\"> inside the Favourites link.");
  window.__ckSamePage = true;
  await clickLink(toFav, "The Favourites link");
  T.must(path() === "/favorites", "Clicking Favourites should change the address to /favorites.");
  T.must(window.__ckSamePage, "The page reloaded: use <NavLink> or <Link>, not <a href>.");
  T.must(!cards().length, "The product list should not show on /favorites.");
  await clickLink(T.$('#main-nav a[href="/"]'), "The Products link");
  await T.waitFor(() => path() === "/" && cards().length > 0, "Clicking Products should go back to / and show the list.");
});

task("Task 2 · A \"Page not found\" page for unknown addresses", async () => {
  if (await T.isDev()) await page("NotFoundPage");
  await T.go("/this-page-does-not-exist");
  await T.waitFor(() => T.$("#not-found"), "At an unknown address, show <section id=\"not-found\">: <Route path=\"*\" element={<NotFoundPage />} />.");
  T.must(T.$("#main-nav"), "The header with the links should stay on the not-found page too (keep <Header /> outside <Routes>).");
  T.must(T.$('#not-found a[href="/"]'), "#not-found should have a link back to \"/\".");
  await clickLink(T.$('#not-found a[href="/"]'), "The link in #not-found");
  await T.waitFor(() => path() === "/" && cards().length > 0, "Its link should go to the home page.");
});

task("Task 3 · Product page at /products/:id", async () => {
  if (await T.isDev()) {
    await page("ProductPage");
    const src = await T.code("/src/pages/ProductPage.jsx");
    T.must(/useParams\s*\(/.test(src), "ProductPage should read the id with useParams().");
    T.must(!/fetch\s*\(/.test(src), "ProductPage should use getProduct from api.js, not fetch.");
  }
  const p = await T.api("/products/3");
  await T.withFetch(slow(window.fetch), async () => {
    await T.go("/products/3");
    T.must(T.$("#loading"), "While the product loads, show <p id=\"loading\">.");
    await T.waitFor(() => T.text("#details-title") === p.title, `/products/3 should show <h2 id="details-title">${p.title}</h2>.`);
  });
  T.must(T.text("#details-description") === p.description, "Show the description in #details-description.");
  T.must(T.text("#details-stock") === "In stock: " + p.stock, `#details-stock should be "In stock: ${p.stock}".`);
  T.must(!T.$("#loading"), "#loading disappears when the product is there.");
  const q = await T.api("/products/5");
  await T.go("/products/5");
  await T.waitFor(() => T.text("#details-title") === q.title, "Going from /products/3 to /products/5 should load product 5: put [id] in the useEffect dependency array.");
  await T.go("/products/99999");
  await T.waitFor(() => T.text("#error") === "Product not found.", "For /products/99999 (404) show <p id=\"error\">Product not found.</p>. Hint: err.status === 404 in .catch.");
  T.must(!T.$("#details-title"), "Don't show the old product together with the error.");
});

task("Task 4 · Cards link to their page, and back", async () => {
  await home();
  const li = cards()[1], id = li.dataset.id;
  const a = li.querySelector(`a[href="/products/${id}"]`);
  T.must(a, `Each card's title should be a <Link to={\`/products/\${product.id}\`}> (card ${id} has no link to /products/${id}).`);
  T.must(!li.querySelector(".details"), "Remove the old Details button: the link replaces it.");
  const p = await T.api("/products/" + id);
  window.__ckSamePage = true;
  await clickLink(a, "The card link");
  await T.waitFor(() => path() === "/products/" + id && T.text("#details-title") === p.title, `Clicking the card should open /products/${id} with its title.`);
  T.must(window.__ckSamePage, "The page reloaded: use <Link>, not <a href>.");
  const back = T.$("#back");
  T.must(back && back.getAttribute("href") === "/", "The product page needs <Link id=\"back\" to=\"/\">.");
  await clickLink(back, "#back");
  await T.waitFor(() => path() === "/" && cards().length > 0, "#back should go to / and show the list again.");
});

task("Task 5 · Favourites page (stretch)", async () => {
  if (await T.isDev()) await page("FavoritesPage");
  await home();
  // make sure exactly the first two cards are favourites
  localStorage.setItem("fav-products", "[]");
  for (const li of cards()) if (li.querySelector(".fav").textContent === "♥") await T.click(li.querySelector(".fav"));
  const ids = cards().slice(0, 2).map((li) => Number(li.dataset.id));
  for (const li of cards().slice(0, 2)) await T.click(li.querySelector(".fav"));
  await T.waitFor(() => Number(T.text("#fav-count")) === 2, "After two ♡ clicks, #fav-count in the header should be 2.");
  await clickLink(T.$('#main-nav a[href="/favorites"]'), "The Favourites link");
  await T.waitFor(() => favCards().length === 2, "/favorites should show <ul id=\"fav-list\"> with one card per favourite (2).");
  T.must(favCards().map((li) => Number(li.dataset.id)).join() === ids.join(), "The favourites page should show the products you marked, in order.");
  await T.click(favCards()[0].querySelector(".fav"));
  await T.waitFor(() => favCards().length === 1 && Number(T.text("#fav-count")) === 1, "Clicking ♥ on the favourites page removes it from the list and the count.");
  await T.click(favCards()[0].querySelector(".fav"));
  await T.waitFor(() => T.text("#fav-empty") === "No favourites yet.", "With no favourites, show <p id=\"fav-empty\">No favourites yet.</p>.");
  await T.go("/");
});

task("Task 6 · The built version works (stretch)", async () => {
  if (await T.isDev()) throw new Error("Stop the dev server, run npm run build, then npm run preview, open http://localhost:4173 and press Check again. Then also type http://localhost:4173/products/2 in the address bar and press Enter.");
  await T.go("/products/2");
  const p = await T.api("/products/2");
  await T.waitFor(() => T.text("#details-title") === p.title, "In the built app, /products/2 should show product 2.");
  await T.go("/nope");
  await T.waitFor(() => T.$("#not-found"), "In the built app, unknown addresses should show #not-found.");
  await T.go("/");
});
