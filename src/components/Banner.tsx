import banner from "@/assets/appto-boas-vindas-3d.png.asset.json";
import { ArrowRight } from "lucide-react";

export function Banner() {
  return (
    <section aria-label="Boas-vindas à Appto" className="welcome-banner overflow-hidden rounded-2xl border border-brand/20 bg-catalog-blue shadow-float sm:rounded-3xl">
      <img
        src={banner.url}
        alt="Seja muito bem-vindo à Appto"
        className="block aspect-[8/3] w-full object-contain"
        width={1920}
        height={720}
        fetchPriority="high"
      />
      <div className="flex justify-center py-2.5 sm:py-3">
        <a href="#ofertas" className="inline-flex items-center gap-2 rounded-full border border-catalog-foreground/40 bg-catalog-foreground/20 px-5 py-1.5 text-sm font-semibold text-catalog-foreground shadow-card transition-colors hover:bg-catalog-foreground/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-catalog-foreground">
          Ver ofertas <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
