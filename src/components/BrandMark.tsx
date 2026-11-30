// Displays the client's EXACT uploaded Nutrifield wordmark (Blue "Nutri" + Green "field" + 2 leaves)
// When placed on light #FBFCF8 header, nests inside a crisp deep-forest badge so mix-blend-screen renders cleanly.
export function NutrifieldLogo({ onDark = false }: { dark?: boolean; compact?: boolean; onDark?: boolean } = {}) {
  return (
    <div
      className={`inline-flex items-center select-none ${
        onDark ? '' : 'bg-[#0E2A1D] px-3 py-1.5 rounded-xl shadow-sm'
      }`}
    >
      <img
        src="/images/brand/nutrifield-logo.jpg"
        alt="Nutrifield Agro Science"
        className="h-6 sm:h-7 w-auto object-contain mix-blend-screen brightness-110 contrast-115"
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
