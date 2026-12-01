import { useState } from "react";

type Props = { src: string; alt: string; className?: string; eager?: boolean; sizes?: string };

/** Lazy image with a soft placeholder and responsive srcset for Unsplash sources. */
export default function Img({ src, alt, className = "", eager, sizes = "(max-width: 640px) 100vw, 400px" }: Props) {
  const [loaded, setLoaded] = useState(false);
  const srcSet = src.includes("images.unsplash.com")
    ? [480, 768, 1200].map((w) => `${src.replace(/w=\d+/, `w=${w}`)} ${w}w`).join(", ")
    : undefined;
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      // @ts-expect-error fetchpriority is valid HTML
      fetchpriority={eager ? "high" : "auto"}
      onLoad={() => setLoaded(true)}
      className={`${className} bg-zinc-200 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
    />
  );
}
