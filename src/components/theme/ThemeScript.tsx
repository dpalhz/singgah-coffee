import Script from "next/script";
import { THEME_STORAGE_KEY } from "@/lib/theme";

const themeScript = `(function(){try{var key=${JSON.stringify(THEME_STORAGE_KEY)};var stored=window.localStorage.getItem(key);var theme=stored==="dark"||stored==="light"?stored:(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var root=document.documentElement;root.setAttribute("data-theme",theme);root.classList.toggle("dark",theme==="dark");root.style.colorScheme=theme;}catch(error){}})();`;

export function ThemeScript() {
  return (
    <Script
      dangerouslySetInnerHTML={{ __html: themeScript }}
      id="singgah-theme-script"
      strategy="beforeInteractive"
    />
  );
}
