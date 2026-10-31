import Image from "next/image";

export function Avatar({
  src,
  name,
  size = 40,
  accent,
  ring = false,
  eager = false,
  className = '',
}: {
  src: string;
  name: string;
  size?: number;
  accent?: string;
  ring?: boolean;
  eager?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`relative inline-flex shrink-0 rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        boxShadow: ring && accent ? `0 0 0 2px #07070a, 0 0 0 3.5px ${accent}` : undefined,
      }}
    >
      <Image
        src={src}
        alt={name}
        width={size * 2}
        height={size * 2}
        loading={eager ? "eager" : "lazy"}
        className="h-full w-full rounded-full object-cover"
      />
    </span>
  );
}
