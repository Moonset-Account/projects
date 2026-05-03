/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				climbing: {
					yellow: '#FFB703',
					orange: '#FB8500',
					red: '#E63946',
					blue: '#1D3557',
					green: '#2A9D8F',
					gray: '#457B9D',
					wall: '#1A1A2E',
					hold: '#16213E'
				}
			}
		}
	},
	plugins: []
};
