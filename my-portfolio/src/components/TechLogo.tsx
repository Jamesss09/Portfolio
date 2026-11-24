import type { SimpleIcon } from 'simple-icons';
import type { LucideIcon } from 'lucide-react';

type IconSource = {
  kind: 'simple' | 'lucide';
  icon: SimpleIcon | LucideIcon;
};

const adaptiveMonochromeBrands = new Set(['express', 'expo', 'github']);

/** Figma's official mark uses five colors; Simple Icons is monochrome. */
function FigmaLogo({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 38 57" width={size * (2 / 3)} height={size} aria-hidden="true">
      <path fill="#F24E1E" d="M19 0H9.5a9.5 9.5 0 0 0 0 19H19V0Z" />
      <path fill="#FF7262" d="M19 0h9.5a9.5 9.5 0 0 1 0 19H19V0Z" />
      <path fill="#A259FF" d="M19 19H9.5a9.5 9.5 0 0 0 0 19H19V19Z" />
      <circle cx="28.5" cy="28.5" r="9.5" fill="#1ABCFE" />
      <path fill="#0ACF83" d="M19 38H9.5a9.5 9.5 0 1 0 9.5 9.5V38Z" />
    </svg>
  );
}

/**
 * Renders a technology logo in its brand color.
 * - kind "simple"  -> official brand SVG from the simple-icons dataset (colored with the brand hex)
 * - kind "lucide"  -> generic fallback icon for things without a brand logo (e.g. AI / ML)
 */
export function TechLogo({ source, size = 14 }: { source: IconSource; size?: number }) {
  if (source.kind === 'lucide') {
    const LucideIcon = source.icon as LucideIcon;
    return <LucideIcon size={size} className="shrink-0 text-primary-light" aria-hidden="true" />;
  }

  const brand = source.icon as SimpleIcon;
  const adaptive = adaptiveMonochromeBrands.has(brand.slug);
  const knockoutBackground =
    brand.slug === 'javascript' ? '#111111' : brand.slug === 'typescript' ? '#ffffff' : undefined;

  return (
    <span className="grid size-6 shrink-0 place-items-center" aria-hidden="true" title={brand.title}>
      {brand.slug === 'figma' ? (
        <FigmaLogo size={size} />
      ) : (
        <span
          className="grid place-items-center overflow-hidden rounded-[2px]"
          style={{ width: size, height: size, backgroundColor: knockoutBackground }}
        >
          <svg
            viewBox="0 0 24 24"
            width={size}
            height={size}
            fill={adaptive ? 'currentColor' : `#${brand.hex}`}
            className={adaptive ? 'text-[#181717] dark:text-white' : undefined}
          >
            <path d={brand.path} />
          </svg>
        </span>
      )}
    </span>
  );
}

export default TechLogo;
export type { IconSource };
