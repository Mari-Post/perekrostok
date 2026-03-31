import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  // Base should be '/' for custom domains
  base: '/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'pages/about.html'),
        events: resolve(__dirname, 'pages/events.html'),
        contact: resolve(__dirname, 'pages/contact.html'),
        'event-detail': resolve(__dirname, 'pages/event-detail.html'),
        'announcement-detail': resolve(__dirname, 'pages/announcement-detail.html'),
      }
    }
  }
})
