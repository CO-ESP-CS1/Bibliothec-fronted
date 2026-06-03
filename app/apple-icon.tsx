import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Icône écran d'accueil iOS / Android — emblème Soleil d'Afrik. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          overflow: "hidden",
          borderRadius: "50%",
          background: "#FF7A00",
          display: "flex",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 38,
            left: "50%",
            marginLeft: -30,
            width: 60,
            height: 60,
            borderRadius: "50%",
            background: "#FFD54F",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 52,
            left: 0,
            width: "100%",
            height: 28,
            background: "#6B4423",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 28,
            left: 0,
            width: "100%",
            height: 26,
            background: "#C4A574",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            height: 30,
            background: "#4A3728",
          }}
        />
      </div>
    ),
    size,
  );
}
