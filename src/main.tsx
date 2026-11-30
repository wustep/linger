import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

function App() {
  return (
    <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#16110d', color: '#f1e8da', fontFamily: 'Georgia, serif' }}>
      <p style={{ fontSize: '2rem', fontStyle: 'italic' }}>linger</p>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
