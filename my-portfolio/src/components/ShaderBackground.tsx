import { useTheme } from '../hooks/useTheme';

/**
 * Fixed, full-viewport background behind all page content.
 * Static only — the animated WebGL violet nebula was removed per request,
 * so this now renders a calm royal-purple gradient on desktop/mobile.
 * A faint engraved grid and a low warm glow give the flat colour depth
 * without adding motion. Minimalist theme stays plain paper.
 * Royal Purple is the primary theme and the default.
 */
const ShaderBackground = () => {
  const { isMinimalist } = useTheme();

  if (isMinimalist) {
    return (
      <>
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 bg-bg-primary"
          style={{ background: '#fafaf9' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-[0.55]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(28,25,23,0.035) 1px, transparent 1px),' +
              'linear-gradient(to bottom, rgba(28,25,23,0.035) 1px, transparent 1px)',
            backgroundSize: '96px 96px',
            maskImage: 'radial-gradient(ellipse 85% 65% at 50% 25%, black, transparent 78%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 85% 65% at 50% 25%, black, transparent 78%)',
          }}
        />
      </>
    );
  }

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(58% 52% at 72% 16%, rgba(109,40,217,0.32), transparent 72%),' +
            'radial-gradient(48% 44% at 16% 76%, rgba(139,92,246,0.18), transparent 72%),' +
            'radial-gradient(38% 34% at 88% 86%, rgba(196,167,106,0.055), transparent 74%),' +
            '#100718',
        }}
      />
      {/* Faint engraved grid — strongest near the top, gone by the fold. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.6]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(167,139,250,0.055) 1px, transparent 1px),' +
            'linear-gradient(to bottom, rgba(167,139,250,0.055) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
          maskImage: 'radial-gradient(ellipse 90% 70% at 55% 22%, black, transparent 76%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 90% 70% at 55% 22%, black, transparent 76%)',
        }}
      />
    </>
  );
};

export default ShaderBackground;
