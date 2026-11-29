// Displays the client's EXACT uploaded Nutrifield wordmark (Blue "Nutri" + Green "field" + 2 leaves)
// Uses mix-blend-screen so the black JPG background disappears cleanly on dark translucent surfaces.
export function NutrifieldLogo(_props: { dark?: boolean; compact?: boolean } = {}) {
  return (
    <div className="inline-flex items-center select-none">
      <img
        src="/images/brand/nutrifield-logo.jpg"
        alt="Nutrifield Agro Science"
        className="h-7 sm:h-8 w-auto object-contain mix-blend-screen brightness-110 contrast-115"
      />
    </div>
  )
}

// Client's Smart Farmers circular emblem — placed cleanly in the Footer
export function SmartFarmersEmblem({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const cls =
    size === 'lg'
      ? 'w-20 h-20'
      : size === 'sm'
        ? 'w-11 h-11'
        : 'w-16 h-16'
  return (
    <img
      src="/images/brand/nutrifield-badge.jpg"
      alt="Nutrifield Smart Farmers"
      className={`${cls} rounded-full object-cover border border-[#A3D65C]/60 shadow-lg shrink-0 bg-black`}
    />
  )
}
