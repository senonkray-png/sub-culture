'use client';

import Image from 'next/image';
import { useState } from 'react';

interface LogoImageProps {
  width: number;
  height: number;
  className?: string;
}

export default function LogoImage({ width, height, className }: LogoImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <Image
      src="/logo.png"
      alt="SubCulture"
      width={width}
      height={height}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
