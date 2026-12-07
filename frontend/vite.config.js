import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // El DNS publico del LoadBalancer de EKS es dinamico, por lo que se permite
  // cualquier host en el servidor de preview (vite preview)
  preview: {
    allowedHosts: true,
  },
})
