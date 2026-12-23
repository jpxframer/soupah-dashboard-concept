import { ImageResponse } from "next/og";
import { countedStatuses, startState, summarise } from "@/lib/story";
import { change, money, percent, statusWords } from "@/lib/format";

// The picture shown when the link is shared. Every figure comes from the
// starting state of the story, like the Overview a visitor first sees.
export const alt = "Wealth dashboard concept by Promise James. Net worth, and how much of it is proven by documents.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Colours from docs/DESIGN_RULES.md.
const square = { verified: "#0B3C2B", estimated: "#BDBDBD", disputed: "#B3382C", outdated: "#E0A93B" } as const;

// Geist and Sora come from Google Fonts while the image is built. If that
// fails, the image still builds with the default font.
async function font(family: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&display=swap`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function Image() {
  const s = summarise(startState);
  const [geist, geistMedium, sora] = await Promise.all([font("Geist", 400), font("Geist", 500), font("Sora", 300)]);
  const fonts = [
    geist && { name: "Geist", data: geist, weight: 400 as const },
    geistMedium && { name: "Geist", data: geistMedium, weight: 500 as const },
    sora && { name: "Sora", data: sora, weight: 300 as const },
  ].filter((f) => !!f);

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#FAFAFA", padding: 32, fontFamily: "Geist" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            background: "#FFFFFF",
            border: "1px solid #ECECEC",
            borderRadius: 24,
            padding: "52px 60px",
            color: "#121212",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 34, fontWeight: 500, letterSpacing: "-0.02em" }}>
              Wealth dashboard concept
            </div>
            <div style={{ display: "flex", fontSize: 24, color: "#707070", marginTop: 8 }}>
              What do we own, and can I trust this number?
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 22, color: "#707070" }}>Net worth</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 24, marginTop: 4 }}>
              <div style={{ display: "flex", fontFamily: "Sora", fontWeight: 300, fontSize: 96, letterSpacing: "-0.045em" }}>
                {money(s.netWorth)}
              </div>
              <div style={{ display: "flex", fontSize: 24, color: "#0B6E3D" }}>
                {change(s.sinceOctober)} since October
              </div>
            </div>

            {/* Each block is its true share of everything owned. */}
            <div style={{ display: "flex", height: 14, marginTop: 28, background: "#F3F3F3", borderRadius: 7, overflow: "hidden" }}>
              {countedStatuses
                .filter((st) => s.byStatus[st].amount > 0)
                .map((st) => (
                  <div
                    key={st}
                    style={{ display: "flex", width: `${(s.byStatus[st].amount / s.owned) * 100}%`, background: square[st] }}
                  />
                ))}
            </div>
            <div style={{ display: "flex", gap: 32, marginTop: 18, fontSize: 20, color: "#555555" }}>
              {countedStatuses
                .filter((st) => s.byStatus[st].amount > 0)
                .map((st) => (
                  <div key={st} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ display: "flex", width: 12, height: 12, borderRadius: 3, background: square[st] }} />
                    {statusWords[st]} {percent(s.byStatus[st].percent)}
                  </div>
                ))}
            </div>
          </div>

          <div style={{ display: "flex", fontSize: 18, color: "#707070" }}>
            Independent concept by Promise James. The family and all figures are invented.
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
