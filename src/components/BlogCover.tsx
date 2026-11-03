type BlogCoverProps = {
  image: { src: string; small: string; width: number; height: number };
  alt: string;
  card?: boolean;
  eager?: boolean;
};

export function BlogCover({ image, alt, card, eager }: BlogCoverProps) {
  // The build creates these two WebP files. Keep the original URL available to image search and social crawlers.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={image.src} srcSet={`${image.small} 640w, ${image.src} ${image.width}w`}
    sizes={card ? '(min-width: 1024px) 480px, (min-width: 640px) 47vw, 100vw' : '(min-width: 768px) 704px, 100vw'}
    width={image.width} height={image.height} alt={alt} loading={eager ? 'eager' : 'lazy'}
    fetchPriority={eager ? 'high' : undefined} decoding="async" className="block aspect-video w-full rounded-xl object-cover" />;
}
