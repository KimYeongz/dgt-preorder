/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Prompt', 'sans-serif'],
            },
            colors: {
                'dgt-blue': '#1A365D',
                'dgt-orange': '#F97316',
                'dgt-dark': '#0F172A',
                'dgt-light': '#F8FAFC',
            }
        },
    },
    plugins: [],
}
