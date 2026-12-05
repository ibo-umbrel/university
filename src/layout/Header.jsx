import { NavLink } from "react-router";



function Header({ count })
{
    return (
        <header className="top">
            <div>
                <h1>Product shop</h1>
                <p>Data from dummyjson.com</p>
            </div>
            <nav id="main-nav">
                <NavLink to="/">Products</NavLink>
                <NavLink to="/favorites">Favourites: <b id="fav-count">{count}</b></NavLink>
            </nav>
        </header>
    )
};


export default Header;
