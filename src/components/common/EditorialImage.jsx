import { useEffect, useState } from 'react';

import heroStudioImg from '../../assets/images/hero_study_atelier_1795780944351.webp';
import pairCollabImg from '../../assets/images/editorial_pair_collaboration_1795780944526.webp';
import notebookDeskImg from '../../assets/images/showcase_notebook_desk_1795780945024.webp';

export const EDITORIAL_IMAGES = {
  heroStudio: heroStudioImg,
  pairCollab: pairCollabImg,
  notebookDesk: notebookDeskImg,
};

export function EditorialImage({
  src,
  alt,
  className = '',
  loading = 'eager',
  width,
  height,
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br from-subtle to-line ${className}`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      width={width}
      height={height}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function PageBanner({ children, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-line border-t-2 border-t-line-strong bg-surface p-6 sm:p-8 ${className}`}
    >
      {children}
    </div>
  );
}
