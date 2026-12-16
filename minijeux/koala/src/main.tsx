import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

// appui long sur un bouton du jeu : pas de menu du navigateur (il volerait le doigt)
document.addEventListener('contextmenu', (e) => e.preventDefault());
