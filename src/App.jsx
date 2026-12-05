import useLocalStorage from "./hooks/useLocalStorage.js";
import HomePage from "./pages/HomePage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import FavoritesPage from "./pages/FavoritesPage.jsx";
import { Route, Routes } from "react-router";
import Header from "./layout/Header.jsx";

export default function App() {
    const [favs, setFavs] = useLocalStorage("fav-products", []);

    function toggleFav(id)
    {
        setFavs(
            favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id],
        );
    }

    return (
        <>
            <Header count={favs.length} />
            <main>
                <Routes>
                    <Route path="/" element={<HomePage favs={favs} onToggleFav={toggleFav} />} />
                    <Route path="/products/:id" element={<ProductPage />} />
                    <Route path="/favorites" element={<FavoritesPage favs={favs} onToggleFav={toggleFav} />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </main>
        </>
    );
}
