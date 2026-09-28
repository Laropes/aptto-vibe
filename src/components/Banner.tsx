import bannerClaro from "@/assets/banner-claro.png.asset.json";
import bannerEscuro from "@/assets/banner-escuro.webp.asset.json";
import { useTheme } from "@/lib/theme";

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
