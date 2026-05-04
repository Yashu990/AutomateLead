/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111816",
        muted: "#52615d",
        paper: "#f7faf8",
        line: "#dbe5df",
        leaf: "#0fa66a",
        "leaf-dark": "#08744a",
        coral: "#de4d4d",
        sun: "#f3cf4a",
        aqua: "#d7f5ea",
      },
      boxShadow: {
        soft: "0 20px 55px rgba(17, 24, 22, 0.12)",
        "soft-lg": "0 25px 70px rgba(17, 24, 22, 0.14)",
        "soft-md": "0 10px 30px rgba(17, 24, 22, 0.08)",
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', '"Roboto"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
