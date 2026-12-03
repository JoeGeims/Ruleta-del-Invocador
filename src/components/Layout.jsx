import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
    return (
        <div className="app-container">
            {/* Contenedor de las imágenes de fondo */}
            <div className="background-art">
                <img src="/fondo-izq.png" alt="Fondo Izquierda" className="bg-img bg-left" />
                <img src="/fondo-der.png" alt="Fondo Derecha" className="bg-img bg-right" />
            </div>

            <Navbar />
            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
    }
    