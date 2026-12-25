import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";
import { button } from "@/styles/button";
import { layout } from "@/styles/layout";
import { text } from "@/styles/text";

export const metadata: Metadata = buildPageMetadata({
  path: "/404",
  title: "Stránka nenalezena",
  description: "Požadovaná stránka na webu Dekonstrukce státu nebyla nalezena.",
  noIndex: true,
});

export default function NotFound() {
  return (
    <div {...stylex.props(layout.page)}>
      <div {...stylex.props(layout.narrow, layout.narrowLeft)}>
        <p data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
          Chyba 404
        </p>
        <h1 data-grid="h1" {...stylex.props(text.h1, text.headingAfterMeta)}>
          Stránka nenalezena
        </h1>
        <p {...stylex.props(text.lead, text.leadMuted)}>
          Požadovaná adresa na webu Dekonstrukce státu neexistuje nebo byla
          přesunuta.
        </p>
        <div {...stylex.props(button.row)}>
          <a href="/" data-grid="btn" {...stylex.props(button.primary)}>
            Zpět na úvod
          </a>
          <a
            href="/publikace"
            data-grid="btn-outline"
            {...stylex.props(button.outline)}
          >
            Publikace
          </a>
          <a
            href="/blog"
            data-grid="btn-outline"
            {...stylex.props(button.outline)}
          >
            Blog
          </a>
        </div>
      </div>
    </div>
  );
}
