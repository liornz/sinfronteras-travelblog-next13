'use client';

import Image, { getImageProps, type ImageProps } from 'next/image';
import { preload as preloadResource } from 'react-dom';
import { RESIZED } from '@/lib/image-loader';

// next/image with an AVIF <source> in front: browsers that support AVIF take it, the rest
// fall back to the <img>'s WebP srcset. Both are pre-built by scripts/build-images.mjs.
// Wrapping (instead of getImageProps alone) keeps next/image's blur placeholder working.
// Client component: the custom loader is a client module, so getImageProps must run here.
// `wide` swaps in another image (e.g. a bigger external one) where its media query matches.
type Props = ImageProps & { wide?: { media: string; src: string } };

export default function Picture({ preload, alt, wide, ...props }: Props) {
  if (typeof props.src !== 'string' || !RESIZED.test(props.src)) {
    return <Image alt={alt} preload={preload} {...props} />;
  }

  // placeholder/blurDataURL only affect rendering, not the srcset.
  const srcProps = { ...props, alt, placeholder: undefined, blurDataURL: undefined };
  const { srcSet, sizes } = getImageProps(srcProps).props;
  const avifSrcSet = srcSet?.replace(/\.webp(?=\s)/g, '.avif');

  // next/image's own preload would fetch the WebP. Preload the AVIF instead; browsers that
  // can't show AVIF skip a typed preload and just load the <img> eagerly.
  // With `wide`, each preload only applies to its own screen size.
  if (preload && avifSrcSet) {
    const href = avifSrcSet.split(' ')[0];
    const media = wide && `not all and ${wide.media}`;
    preloadResource(href, { as: 'image', type: 'image/avif', imageSrcSet: avifSrcSet, imageSizes: sizes, fetchPriority: 'high', media });
  }
  if (preload && wide) preloadResource(wide.src, { as: 'image', fetchPriority: 'high', media: wide.media });

  return (
    <picture className="contents">
      {wide && <source media={wide.media} srcSet={wide.src} />}
      <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} />
      <Image alt={alt} {...props} {...(preload && { loading: 'eager', fetchPriority: 'high' })} />
    </picture>
  );
}
