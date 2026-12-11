import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { firebaseConfig } from '@/firebase-config'

const sinConfigurar = String(firebaseConfig.apiKey || '').startsWith('PEGA_AQUI')

function FaltaConfiguracion() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#F3F6F5] p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#D3DCDA] bg-white p-6 text-[#1F2D2C] shadow-sm">
        <h1 className="text-[18px] font-semibold">Falta conectar Firebase</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-[#55655F]">
          Pega los datos de tu proyecto de Firebase en el archivo <code>src/firebase-config.js</code> y
          vuelve a publicar. Los pasos están en el archivo README del repositorio.
        </p>
      </div>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  sinConfigurar ? <FaltaConfiguracion /> : <App />
)
