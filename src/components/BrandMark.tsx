// Displays the client's EXACT uploaded Nutrifield logo (Blue "Nutri" + Green "field" + 2 leaves)
// Uses mix-blend-screen so the black JPG background disappears cleanly on dark translucent surfaces!
export function NutrifieldLogo(_props: { dark?: boolean; compact?: boolean } = {}) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/images/brand/nutrifield-badge.jpg"
        alt="Nutrifield Smart Farmers Emblem"
        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-[#A3D65C]/70 shadow-md shrink-0 bg-black"
      />
      <img
        src="/images/brand/nutrifield-logo.jpg"
        alt="Nutrifield"
        className="h-7 sm:h-8 w-auto object-contain mix-blend-screen brightness-110 contrast-115"
      />
    </div>
  )
}
