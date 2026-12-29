import type { Photo } from '../lib/content';

type Props = {
  photo: Photo;
  tall?: Photo; // cadrage vertical pour téléphone
  sizes?: string;
  className?: string;
  priority?: boolean;
};

const srcSet = (p: Photo) => {
  const small = Math.round(p.width * Math.min(1, 1300 / Math.max(p.width, p.height)));
  return `/photos/${p.file}-s.webp ${small}w, /photos/${p.file}.webp ${p.width}w`;
};

export default function Picture({ photo, tall, sizes = '100vw', className, priority }: Props) {
  return (
    <picture>
      {tall && <source media="(max-width: 760px) and (orientation: portrait)" srcSet={srcSet(tall)} sizes="100vw" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={className}
        src={`/photos/${photo.file}-s.webp`}
        srcSet={srcSet(photo)}
        sizes={sizes}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
      />
    </picture>
  );
}
