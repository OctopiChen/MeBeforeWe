/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#ff5e62',
                    dark: '#e54347',
                    light: '#ff8589',
                },
                secondary: {
                    DEFAULT: '#ff9966',
                    dark: '#e67e4d',
                    light: '#ffb088',
                },
                background: '#f5f5f5',
                surface: '#ffffff',
                textPrimary: '#1a1a1a',
                textSecondary: '#666666',
                border: '#e0e0e0',
                success: '#4caf50',
                warning: '#ff9800',
                error: '#f44336',
                info: '#2196f3',
            },
            fontFamily: {
                sans: ['Inter', 'Noto Sans TC', 'sans-serif'],
            },
            spacing: {
                xs: '0.25rem',
                sm: '0.5rem',
                md: '1rem',
                lg: '1.5rem',
                xl: '2rem',
                '2xl': '3rem',
            },
        },
    },
    plugins: [],
}
