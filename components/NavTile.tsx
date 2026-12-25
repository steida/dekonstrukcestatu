import * as stylex from "@stylexjs/stylex";
import type { FC, ReactNode } from "react";
import { Cz } from "./Cz";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";

interface NavTileProps {
  href: string;
  eyebrow: ReactNode;
  children: ReactNode;
}

/** A tile that links to a related page. */
export const NavTile: FC<NavTileProps> = ({ href, eyebrow, children }) => (
  <a
    href={href}
    data-grid="tile"
    {...stylex.props(tile.base, stylex.defaultMarker())}
  >
    <div data-grid="eyebrow" {...stylex.props(text.eyebrow)}>
      {/* <Cz> around the page reaches children only, not props. */}
      <Cz>{eyebrow}</Cz>
    </div>
    <div
      data-grid="tile__title"
      {...stylex.props(text.bl, tile.title, tile.titleInLink)}
    >
      {children}
    </div>
  </a>
);
