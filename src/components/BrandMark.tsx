// Displays the client's EXACT uploaded Nutrifield wordmark (Blue "Nutri" + Green "field" + 2 leaves)
// Transparent PNG with zero background box — blends seamlessly on both Light and Dark themes.
export function NutrifieldLogo({ onDark = false }: { dark?: boolean; compact?: boolean; onDark?: boolean } = {}) {
  return (
    <div className="inline-flex items-center select-none">
      <img
        src="/images/brand/nutrifield-logo.png"
        alt="Nutrifield Agro Science"
        className={`h-7 sm:h-8 w-auto object-contain ${
          onDark
            ? 'drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]'
            : 'drop-shadow-[0_1px_2px_rgba(14,42,29,0.14)]'
        }`}
      />
    </div>
  )
}

// Client's Smart Farmers circular emblem — placed cleanly in the Forest Footer
export function SmartFarmersEmblem({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const cls = size === 'lg' ? 'w-20 h-20' : size === 'sm' ? 'w-12 h-12' : 'w-16 h-16'
  return (
    <img
      src="/images/brand/nutrifield-badge.jpg"
      alt="Nutrifield Smart Farmers"
      className={`${cls} rounded-full object-cover border-2 border-[#A3D65C]/70 shadow-md shrink-0 bg-black`}
    />
  )
}
