import Image from "next/image";

export function SauceLogo({ compact = false, eager = false }: { compact?: boolean; eager?: boolean }) {
  return (
    <span className={`relative block h-9 shrink-0 overflow-hidden mix-blend-lighten ${compact ? "w-[128px] sm:w-[184px]" : "w-[168px] sm:w-[184px]"}`}>
      <Image
        src="/brand/gimmethesauce-logo.webp"
        alt="GimmeTheSauce"
        width={1280}
        height={427}
        className="absolute left-0 top-1/2 h-auto w-full -translate-y-1/2"
        unoptimized
        loading={eager ? "eager" : undefined}
      />
    </span>
  );
}
