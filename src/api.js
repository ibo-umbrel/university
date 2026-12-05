// api.js: every request to the server lives in this one file.
// Components import these functions; they never call fetch themselves.
const API = "https://dummyjson.com";

// Fetch helper: throws on network errors AND on 4xx/5xx answers.
// The error remembers the status, so a page can tell "404 not found" from "no internet".
async function getJSON(path) {
  const res = await fetch(API + path);
  if (!res.ok) {
    const error = new Error("HTTP " + res.status);
    error.status = res.status;
    throw error;
  }
  return res.json();
}

export function getCategories() {
  return getJSON("/products/category-list");
}

export async function getProducts(category) {
  const path = category === "all" ? "/products?limit=12" : "/products/category/" + category + "?limit=12";
  const data = await getJSON(path);
  return data.products;
}

export async function searchProducts(query) {
  const data = await getJSON("/products/search?q=" + encodeURIComponent(query) + "&limit=12");
  return data.products;
}

export function getProduct(id) {
  return getJSON("/products/" + id);
}
