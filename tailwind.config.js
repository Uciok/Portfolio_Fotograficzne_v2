/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#c9432b",
        secondary: "#2d5f5d",
        dark: "#0a0a0a",
        // New theme tokens (Home, Navbar, Footer only), sampled from Example/design.webp
        night: "#000026",
        dusk: "#17103C",
        line: "#48386D",
        paper: "#F7FCFF",
        mute: "#A9A6C9",
        lilac: { DEFAULT: "#FBB0FF", 2: "#C07EFF" },
        focus: "#5CFFB0",
        iris: { DEFAULT: "#7E2AD6", hover: "#9A4CF0" },
      },
      fontFamily: {
        archivo: ["Archivo", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
