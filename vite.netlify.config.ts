import { defineConfig, loadEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

// Independent production pipeline; Lovable's preview config is not loaded.
// Netlify makes netlify.toml variables available at build time, not inside
// Functions. Inline only the same public Cloud values already sent to browsers
// so dynamic photos and authenticated server functions work after every deploy.
const env = { ...loadEnv("production", process.cwd(), ""), ...process.env };
const backendUrl = env["VITE_SUPABASE_URL"] ?? env["SUPABASE_URL"];
const publicKey = env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? env["SUPABASE_PUBLISHABLE_KEY"];
if (!backendUrl || !publicKey) throw new Error("Configure as duas variáveis públicas VITE_SUPABASE_* na Netlify.");
if (publicKey.startsWith("sb_secret_")) throw new Error("Uma chave privada não pode ser usada na configuração pública.");

export default defineConfig({
  define: {
    "process.env.SUPABASE_URL": JSON.stringify(backendUrl),
    "process.env.SUPABASE_PUBLISHABLE_KEY": JSON.stringify(publicKey),
  },
  plugins: [
    tsconfigPaths(),
    tanstackStart({ server: { entry: "server" } }),
    nitro({ preset: "netlify" }),
    react(),
    tailwindcss(),
  ],
  resolve: { dedupe: ["react", "react-dom", "@tanstack/react-router"] },
});