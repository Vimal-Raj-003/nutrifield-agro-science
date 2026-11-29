// Official Nutrifield Brand Wordmark (Blue "Nutri" + Leaf-Green "field" + 2 fresh leaves)
// Matches the client's official uploaded logo cleanly on both light (#FBFCF8) and dark (#0E2A1D) surfaces
export function NutrifieldLogo({ dark = false, compact = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/images/brand/nutrifield-badge.jpg"
        alt="Nutrifield Smart Farmers Emblem"
        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-[#A3D65C] shadow-sm shrink-0 bg-black"
      />
      <div className="flex flex-col leading-none">
        <span className="inline-flex items-baseline font-sans text-xl sm:text-2xl font-extrabold tracking-tight">
          <span
            style={{
              background: 'linear-gradient(180deg, #25C5FF 0%, #0E6BE8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Nutri
          </span>
          <span
            style={{
              background: 'linear-gradient(180deg, #B8E82C 0%, #4BA618 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            field
          </span>
        </span>
        {!compact && (
          <span
            className={`text-[9px] font-bold uppercase tracking-[0.18em] mt-0.5 ${
              dark ? 'text-[#A3D65C]' : 'text-[#14532D]/75'
            }`}
          >
            Agro Science · Smart Farmers
          </span>
        )}
      </div>
    </div>
  )
}
