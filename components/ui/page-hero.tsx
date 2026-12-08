import { cn } from "@/lib/utils";

interface PageHeroProps {
  title: string;
  accent?: string;
  subtitle?: string;
  eyebrow?: string;
  /** Foto de fondo */
  image: string;
  /** Encuadre de la foto (object-position), p. ej. "center 80%" */
  position?: string;
  className?: string;
}

/** Cabecera compacta de las páginas internas: foto con zoom lento y título encima. */
export function PageHero({ title, accent, subtitle, eyebrow, image, position = "center", className }: PageHeroProps) {
  return (
    <section className={cn("relative flex min-h-[250px] items-end overflow-hidden bg-ink text-white md:min-h-[300px]", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt=""
        aria-hidden="true"
        style={{ objectPosition: position }}
        className="absolute inset-0 h-full w-full animate-ken-burns object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/45 to-ink/10" />
      <div className="container relative z-10 mx-auto px-4 pb-8 pt-16">
        {eyebrow && <p className="eyebrow-dark mb-2 animate-fade-up">{eyebrow}</p>}
        <h1 className="max-w-4xl animate-fade-up font-display text-4xl leading-[1.05] [animation-delay:120ms] md:text-5xl lg:text-6xl">
          {title}
          {accent && (
            <>
              {" "}
              <span className="text-gold-300">{accent}</span>
            </>
          )}
        </h1>
        {subtitle && (
          <p className="mt-3 max-w-2xl animate-fade-up text-base text-white/85 [animation-delay:240ms] md:text-lg">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
