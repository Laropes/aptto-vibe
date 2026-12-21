import { useTheme } from "@/lib/theme";

const bannerClaro = { url: "/images/banner-claro.png" };
const bannerEscuro = { url: "/images/banner-escuro.webp" };

export function Banner() {
  const { theme } = useTheme();
  const src = theme === "dark" ? bannerEscuro.url : bannerClaro.url;

  return (
    <section className="overflow-hidden rounded-2xl shadow-float">
      <img
        key={theme}
        src={src}
        alt="Seja muito bem-vindo à Appto"
        className="w-full rounded-2xl"
        loading="eager"
      />
    </section>
  );
}
