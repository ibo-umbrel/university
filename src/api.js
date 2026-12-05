
const API = "https://dummyjson.com";


// Fetch helper: throws on network errors AND on 4xx/5xx answers
async function getJSON(path)
{
    try
    {
        const response = await fetch(API+path);
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
    }
    catch (error)
    {
        console.error("Error fetching JSON from " + API + path, error);
        throw error;
    }
}



async function getCategories()
{
    return await getJSON("/products/category-list");
}
async function getProducts(category = null, limit = 12)
{
    const path = category && category !== "all" ? `/products/category/${category}` : "/products";
    return (await getJSON(path + `?limit=${limit}`)).products;
}
async function searchProducts(query, limit = 12)
{
    return (await getJSON(`/products/search?q=${encodeURIComponent(query)}&limit=${limit}`)).products;
}
async function getProduct(id)
{
    return await getJSON(`/products/${id}`);
}


export { getCategories, getProducts, searchProducts, getProduct };