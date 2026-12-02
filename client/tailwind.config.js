/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "custom-color": "#500724 ",
      },
    },
  },
  // line-clamp is built into Tailwind 3.3+, so the old plugin is gone.
  plugins: [],
};
