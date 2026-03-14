// src/main.jsx

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
// !!! Bổ sung import BrowserRouter
import { BrowserRouter } from 'react-router-dom';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* !!! Thêm BrowserRouter ở đây */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)