import { Link } from 'react-router-dom';

export default function Navbar() {
    return (
        <nav className="navbar">
            <div className="nav-logo">Ruleta del invocador</div>
            <ul className="nav-links">
                {/* LINK PARA PASAR DE PAGINA */}
                <li><Link to="/">Inicio</Link></li>
                <li><Link to="/draft">Draft </Link></li>
            </ul>
        </nav>
    );
}