export default function Slide1Cover() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg">
      {/* Subtle radial warm glow bottom-left */}
      <div
        style={{
          position: "absolute",
          bottom: "-10vh",
          left: "-5vw",
          width: "55vw",
          height: "55vw",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(201,168,76,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Top bar — Rockwell wordmark */}
      <div
        style={{
          position: "absolute",
          top: "6vh",
          left: "7vw",
          right: "7vw",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-body-family)",
            fontWeight: 300,
            fontSize: "1.2vw",
            letterSpacing: "0.28em",
            color: "#C9A84C",
            textTransform: "uppercase",
          }}
        >
          Rockwell
        </span>
        <span
          style={{
            fontFamily: "var(--font-body-family)",
            fontWeight: 300,
            fontSize: "1.2vw",
            letterSpacing: "0.18em",
            color: "rgba(245,240,232,0.3)",
            textTransform: "uppercase",
          }}
        >
          Mactan, Cebu
        </span>
      </div>

      {/* Vertical gold rule — left edge */}
      <div
        style={{
          position: "absolute",
          top: "18vh",
          left: "7vw",
          width: "1px",
          height: "64vh",
          background: "linear-gradient(to bottom, #C9A84C 0%, rgba(201,168,76,0.15) 100%)",
        }}
      />

      {/* Main content — offset right of the rule */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "10.5vw",
          right: "7vw",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: "2vh",
        }}
      >
        {/* Label */}
        <div
          style={{
            fontFamily: "var(--font-body-family)",
            fontWeight: 300,
            fontSize: "1.4vw",
            letterSpacing: "0.22em",
            color: "#C9A84C",
            textTransform: "uppercase",
            marginBottom: "3vh",
          }}
        >
          Sales Prototype
        </div>

        {/* Hero headline */}
        <div
          style={{
            fontFamily: "var(--font-display-family)",
            fontWeight: 600,
            fontSize: "8.5vw",
            lineHeight: "0.92",
            letterSpacing: "-0.01em",
            color: "#f5f0e8",
            marginBottom: "4vh",
            textWrap: "balance",
          }}
        >
          Aruga
          <br />
          Sales App
        </div>

        {/* Thin gold rule */}
        <div
          style={{
            width: "6vw",
            height: "1px",
            background: "#C9A84C",
            marginBottom: "3.5vh",
          }}
        />

        {/* Subline */}
        <div
          style={{
            fontFamily: "var(--font-body-family)",
            fontWeight: 300,
            fontSize: "2vw",
            lineHeight: "1.55",
            color: "rgba(245,240,232,0.55)",
            maxWidth: "42vw",
          }}
        >
          A purpose-built sales tool for the
          <br />
          Aruga Resort &amp; Residences team
        </div>
      </div>

      {/* Bottom right — slide number */}
      <div
        style={{
          position: "absolute",
          bottom: "5.5vh",
          right: "7vw",
          fontFamily: "var(--font-body-family)",
          fontWeight: 300,
          fontSize: "1.3vw",
          letterSpacing: "0.18em",
          color: "rgba(245,240,232,0.22)",
        }}
      >
        01
      </div>
    </div>
  );
}
