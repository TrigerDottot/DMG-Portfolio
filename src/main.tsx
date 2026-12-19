import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Activate preloaded Google Fonts stylesheet without render-blocking initial paint
const fontLink = document.getElementById('google-fonts-css') as HTMLLinkElement | null;
if (fontLink) {
  fontLink.rel = 'stylesheet';
}

createRoot(document.getElementById('root')!).render(<App />);
