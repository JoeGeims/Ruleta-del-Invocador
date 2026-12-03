import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Draft from './pages/Draft';

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* El Layout envuelve a todas las páginas */}
                <Route path="/" element={<Layout />}>
                    {/* La ruta vacía (index) muestra el Home */}
                    <Route index element={<Home />} />
                    {/* La ruta /draft muestra el Draft */}
                    <Route path="draft" element={<Draft />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}