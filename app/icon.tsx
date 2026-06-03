import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** Favicon PNG (Safari, anciens navigateurs) — emblème Soleil d'Afrik. */
export default function Icon() {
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
            top: 7,
            left: "50%",
            marginLeft: -11,
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: "#FFD54F",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 10,
            left: 0,
            width: "100%",
            height: 8,
            background: "#6B4423",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 5,
            left: 0,
            width: "100%",
            height: 7,
            background: "#C4A574",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            height: 6,
            background: "#4A3728",
          }}
        />
      </div>
    ),
    size,
  );
}
