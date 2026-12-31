import type { ReactElement } from "react";

/** A window with a small city in it: the card, at the size of an icon. The radius is out of 64. */
const icon = (radius: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#2a2850"/><stop offset=".55" stop-color="#a24d45"/><stop offset=".8" stop-color="#ff9a45"/></linearGradient>
<clipPath id="c"><rect width="64" height="64" rx="${radius}"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="64" height="64" fill="url(#s)"/>
<rect width="64" height="17" fill="#0f1527"/>
<circle cx="14" cy="8.5" r="3.4" fill="#ff5f57"/><circle cx="25" cy="8.5" r="3.4" fill="#febc2e"/><circle cx="36" cy="8.5" r="3.4" fill="#28c840"/>
<path fill="#0a0f1e" d="M0 64V46h20V28h22v11h22v25z"/>
<path fill="#ffc574" d="M24.5 33h5v6h-5zM33 43h5v6h-5zM47 44h5v6h-5zM7 51h5v6H7z"/>
<path fill="#fff0cc" d="M33 33h5v6h-5zM24.5 53h5v6h-5zM55 53h5v6h-5z"/></g>
</svg>`;

export function IconArt({ size, radius = 0 }: { size: number; radius?: number }): ReactElement {
  return (
    <div style={{ display: "flex", width: "100%", height: "100%" }}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img src={`data:image/svg+xml;base64,${btoa(icon(radius))}`} width={size} height={size} />
    </div>
  );
}
