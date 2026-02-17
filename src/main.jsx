import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/global.css'

console.log('[BAZAAR-ASSISTANT] Inicializando aplicação...')
console.log('[BAZAAR-ASSISTANT] Versão: 1.0.0')
console.log('[BAZAAR-ASSISTANT] Timestamp:', new Date().toISOString())

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

console.log('[BAZAAR-ASSISTANT] React montado com sucesso')
