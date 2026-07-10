import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: "class",
    content: [
        "./src/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                brasa: "#e0592a",
                oro: "#c9a54a",
            },
        },
    },
    plugins: [require("tailwindcss-animate")],
};
export default config;
