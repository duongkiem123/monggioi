import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { CombatProvider } from './context/CombatContext.tsx';
import { registerVanKiemQuyTongVfx } from './vfx/kiem-tong/vkqt/VanKiemQuyTongVfx';
import './index.css';

// Initialize procedural VFX textures at game boot
registerVanKiemQuyTongVfx();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CombatProvider>
      <App />
    </CombatProvider>
  </StrictMode>,
);

