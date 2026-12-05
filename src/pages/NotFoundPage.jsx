import { Link } from "react-router";



function NotFoundPage()
{
    return (
        <section id="not-found">
            <h1>404</h1>
            <p>Page not found.</p>
            <Link to="/">Back to home</Link>
        </section>
    );
}

export default NotFoundPage;