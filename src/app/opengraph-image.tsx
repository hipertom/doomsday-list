import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import {
  CINEMA_DATE_LABEL,
  CINEMA_TIME_LABEL,
  FINALE,
  WATCH_ITEMS,
} from "@/data/watchlist";
import { tmdbImage } from "@/lib/images";
import { getArtwork } from "@/lib/tmdb";

export const alt = "Doomsday Watchlist — catch-up list before Avengers: Doomsday";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const DOOM = "#3dff7f";
const STEEL = "#93a3a1";
const BONE = "#ecf2ef";

/** Fetch a Google Font as TTF, subset to the given text. Cached: fonts don't change. */
async function loadGoogleFont(family: string, text: string): Promise<ArrayBuffer | null> {
  "use cache";
  cacheLife("max");
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}&text=${encodeURIComponent(text)}`,
    ).then((r) => r.text());
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    return url ? await fetch(url).then((r) => r.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

export default async function Image() {
  const artwork = await getArtwork();
  const backdrop = tmdbImage(artwork[FINALE.id]?.backdrop, "w1280");

  const title = "DOOMSDAY";
  const kicker = "CATCH-UP PROTOCOL";
  const subtitle = "Everything to watch before Avengers: Doomsday";
  const ticket = `${CINEMA_DATE_LABEL} · ${CINEMA_TIME_LABEL}`;
  const titles = `${WATCH_ITEMS.length} TITLES`;
  const admit = "ADMIT ONE";

  const [bebas, mono, inter] = await Promise.all([
    loadGoogleFont("Bebas Neue", title + admit),
    loadGoogleFont("JetBrains Mono", kicker + ticket + titles),
    loadGoogleFont("Inter", subtitle),
  ]);
  const fonts = [
    bebas && { name: "Bebas Neue", data: bebas, weight: 400 as const, style: "normal" as const },
    mono && { name: "JetBrains Mono", data: mono, weight: 400 as const, style: "normal" as const },
    inter && { name: "Inter", data: inter, weight: 400 as const, style: "normal" as const },
  ].filter((f) => f !== null);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#050706",
          fontFamily: "Inter",
        }}
      >
        {backdrop && (
          <img
            src={backdrop}
            alt=""
            width={1200}
            height={630}
            style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover", opacity: 0.6 }}
          />
        )}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            background:
              "linear-gradient(90deg, rgba(5,7,6,0.97) 0%, rgba(5,7,6,0.85) 45%, rgba(5,7,6,0.35) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            display: "flex",
            background: DOOM,
            boxShadow: `0 0 40px 8px rgba(61,255,127,0.55)`,
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 80px",
            width: "100%",
          }}
        >
          <div
            style={{
              fontFamily: "JetBrains Mono",
              fontSize: 26,
              letterSpacing: 10,
              color: DOOM,
              textShadow: "0 0 18px rgba(61,255,127,0.7)",
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              fontFamily: "Bebas Neue",
              fontSize: 250,
              lineHeight: 0.85,
              marginTop: 12,
              letterSpacing: 6,
              backgroundImage:
                "linear-gradient(180deg, #ffffff 0%, #d9e3e0 38%, #7f8f8c 52%, #e9f1ee 70%, #9fb0ad 100%)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 34, color: STEEL, marginTop: 20 }}>{subtitle}</div>

          <div style={{ display: "flex", alignItems: "center", marginTop: 44 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                border: `3px solid ${DOOM}`,
                borderRadius: 14,
                overflow: "hidden",
                boxShadow: "0 0 30px rgba(61,255,127,0.35)",
              }}
            >
              <div
                style={{
                  fontFamily: "Bebas Neue",
                  fontSize: 40,
                  letterSpacing: 4,
                  background: DOOM,
                  color: "#050706",
                  padding: "10px 22px 6px",
                }}
              >
                {admit}
              </div>
              <div
                style={{
                  fontFamily: "JetBrains Mono",
                  fontSize: 30,
                  color: BONE,
                  padding: "0 24px",
                  borderLeft: `3px dashed ${DOOM}`,
                }}
              >
                {ticket}
              </div>
            </div>
            <div
              style={{
                fontFamily: "JetBrains Mono",
                fontSize: 26,
                letterSpacing: 4,
                color: STEEL,
                marginLeft: 32,
              }}
            >
              {titles}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
