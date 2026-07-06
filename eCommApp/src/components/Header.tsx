import { Link } from 'react-router-dom';

const Header = () => {
    return (
        <header className="app-header">
            <div className="header-brand">
                <h1>The Daily Harvest</h1>
            </div>
            <nav className="header-nav">
                <Link className="nav-tab" to="/">Home</Link>
                <Link className="nav-tab" to="/products">Products</Link>
                <Link className="nav-tab" to="/cart">Cart</Link>
                <Link className="nav-tab nav-tab--admin" to="/login">Admin Login</Link>
            </nav>
        </header>
    );
};

export default Header;
