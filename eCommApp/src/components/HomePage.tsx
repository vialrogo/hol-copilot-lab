import Header from './Header';
import Footer from './Footer';

const HomePage = () => {
    return (
        <div className="app">
            <Header />
            <main className="main-content">
                <section className="hero-card">
                    <div className="hero-icon" aria-label="Fresh produce illustration">🌿</div>
                    <h2>Welcome to the The Daily Harvest!</h2>
                    <p>
                        Check out our products page<br />
                        for some great deals.
                    </p>
                </section>
            </main>
            <Footer />
        </div>
    );
};

export default HomePage;
