import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
	plugins: [svelte()],
	// Relative base so one build works everywhere: a GitHub Pages project
	// subpath, the tailnet server at a root, and file:// alike. The app has no
	// client-side routing, so there is no path for relative URLs to break on.
	base: './',
	server: {
		host: process.env.HOST || '127.0.0.1',
		port: 5271,
		strictPort: true,
		allowedHosts: true,
		open: false
	},
	preview: { port: 5271, strictPort: true },
	build: { target: 'es2022' }
});
