import { Baskervville } from "next/font/google";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { TwoPostcards } from "@/components/TwoPostcards";
import { CINEMA_ASSETS, CINEMA_PATH } from "@/lib/cinema";
import { getStaticPageMeta } from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { Cinema } from "./Cinema";
import { styles } from "./Cinema.styles";

const baskervville = Baskervville({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-cinema",
});

const film = getStaticPageMeta(CINEMA_PATH);
export const metadata = buildStaticPageMetadata(film);

export default function FilmPage() {
  return (
    <>
      <style>{`html,body{--cinema-bg:#090909;background:var(--cinema-bg)}body>header,body>footer{display:none}body{padding-top:0}`}</style>
      <BreadcrumbJsonLd
        items={[
          { name: "Domů", path: "/" },
          { name: "Média", path: "/media" },
          { name: film.title, path: film.url },
        ]}
      />
      <Cinema className={baskervville.variable} assetsBaseUrl={CINEMA_ASSETS}>
        <TwoPostcards style={styles.paperPostcards} />
      </Cinema>
    </>
  );
}
