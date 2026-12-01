import type { SiteConfig } from "@/lib/types";
import { hexToRgbTriplet } from "@/lib/format";

const fontParam = (f: string, weights: string) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:${weights}`;

/** Injeta paleta e fontes configuradas no painel como variáveis CSS. */
export function ThemeVars({ config }: { config: SiteConfig }) {
  const { colors, fonts } = config.theme;
  const css = `:root{${Object.entries(colors)
    .map(([k, v]) => `--c-${k}:${hexToRgbTriplet(v)};`)
    .join("")}--f-display:"${fonts.display}";--f-serif:"${fonts.serif}";--f-script:"${fonts.script}";--f-sans:"${fonts.sans}";}`;
  const families = Array.from(new Set([fonts.display, fonts.serif])).map((f) => fontParam(f, "ital,wght@0,300;0,400;0,500;0,600;1,300;1,400"));
  const href = `https://fonts.googleapis.com/css2?${[...families, `family=${encodeURIComponent(fonts.script).replace(/%20/g, "+")}`, fontParam(fonts.sans, "wght@300;400;500")].join("&")}&display=swap`;
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={href} />
      <style dangerouslySetInnerHTML={{ __html: css }} />
    </>
  );
}
