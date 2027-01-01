import { useState } from 'react';

const approvedArtworkUrl = import.meta.env.VITE_PROOF_BACKGROUND_URL?.trim();

export default function AtmosphereBackground() {
  const [approvedArtworkFailed, setApprovedArtworkFailed] = useState(false);

  return (
    <div className="atmosphere-background" aria-hidden="true">
      <picture className="atmosphere-artwork">
        <source
          media="(max-width: 900px) and (orientation: portrait)"
          srcSet="/atmosphere/proof-atmosphere-portrait.svg"
        />
        <img
          className="atmosphere-artwork-image"
          src="/atmosphere/proof-atmosphere.svg"
          alt=""
          loading="eager"
          decoding="async"
        />
      </picture>
      {approvedArtworkUrl && !approvedArtworkFailed && (
        <img
          className="atmosphere-approved-artwork"
          src={approvedArtworkUrl}
          alt=""
          loading="eager"
          decoding="async"
          onError={() => setApprovedArtworkFailed(true)}
        />
      )}
      <div className="atmosphere-lighting" />
    </div>
  );
}
