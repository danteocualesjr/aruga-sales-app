export default function Slide2Features() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg">
      {/* Subtle top-right glow */}
      <div
        style={{
          position: "absolute",
          top: "-8vh",
          right: "-6vw",
          width: "40vw",
          height: "40vw",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Top bar */}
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
            color: "rgba(245,240,232,0.22)",
            textTransform: "uppercase",
          }}
        >
          02
        </span>
      </div>

      {/* Full-width horizontal gold rule below header */}
      <div
        style={{
          position: "absolute",
          top: "16vh",
          left: "7vw",
          right: "7vw",
          height: "1px",
          background: "rgba(201,168,76,0.22)",
        }}
      />

      {/* Section content */}
      <div
        style={{
          position: "absolute",
          top: "20vh",
          left: "7vw",
          right: "7vw",
          bottom: "8vh",
        }}
      >
        {/* Headline */}
        <div
          style={{
            fontFamily: "var(--font-display-family)",
            fontWeight: 600,
            fontSize: "5vw",
            lineHeight: "1.05",
            letterSpacing: "-0.01em",
            color: "#f5f0e8",
            marginBottom: "6vh",
          }}
        >
          Three tools in one place
        </div>

        {/* Three columns */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "4vw",
          }}
        >
          {/* Column 1 */}
          <div>
            <div
              style={{
                width: "3vw",
                height: "2px",
                background: "#C9A84C",
                marginBottom: "2.5vh",
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-body-family)",
                fontWeight: 300,
                fontSize: "1.3vw",
                letterSpacing: "0.2em",
                color: "#C9A84C",
                textTransform: "uppercase",
                marginBottom: "1.8vh",
              }}
            >
              Lead Pipeline
            </div>
            <div
              style={{
                fontFamily: "var(--font-display-family)",
                fontWeight: 600,
                fontSize: "2.8vw",
                lineHeight: "1.15",
                color: "#f5f0e8",
                marginBottom: "2.2vh",
              }}
            >
              Every prospect, visible
            </div>
            <div
              style={{
                fontFamily: "var(--font-body-family)",
                fontWeight: 300,
                fontSize: "1.7vw",
                lineHeight: "1.65",
                color: "rgba(245,240,232,0.52)",
              }}
            >
              Filter by score, stage, unit type, or budget. AI summaries tell you who to contact first.
            </div>
          </div>

          {/* Column 2 */}
          <div>
            <div
              style={{
                width: "3vw",
                height: "2px",
                background: "#C9A84C",
                marginBottom: "2.5vh",
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-body-family)",
                fontWeight: 300,
                fontSize: "1.3vw",
                letterSpacing: "0.2em",
                color: "#C9A84C",
                textTransform: "uppercase",
                marginBottom: "1.8vh",
              }}
            >
              Activity Timeline
            </div>
            <div
              style={{
                fontFamily: "var(--font-display-family)",
                fontWeight: 600,
                fontSize: "2.8vw",
                lineHeight: "1.15",
                color: "#f5f0e8",
                marginBottom: "2.2vh",
              }}
            >
              A complete history
            </div>
            <div
              style={{
                fontFamily: "var(--font-body-family)",
                fontWeight: 300,
                fontSize: "1.7vw",
                lineHeight: "1.65",
                color: "rgba(245,240,232,0.52)",
              }}
            >
              Log every call, email, and site visit. Stage changes tracked automatically — the pipeline always reflects reality.
            </div>
          </div>

          {/* Column 3 */}
          <div>
            <div
              style={{
                width: "3vw",
                height: "2px",
                background: "#C9A84C",
                marginBottom: "2.5vh",
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-body-family)",
                fontWeight: 300,
                fontSize: "1.3vw",
                letterSpacing: "0.2em",
                color: "#C9A84C",
                textTransform: "uppercase",
                marginBottom: "1.8vh",
              }}
            >
              AI Tools
            </div>
            <div
              style={{
                fontFamily: "var(--font-display-family)",
                fontWeight: 600,
                fontSize: "2.8vw",
                lineHeight: "1.15",
                color: "#f5f0e8",
                marginBottom: "2.2vh",
              }}
            >
              Proposals in one click
            </div>
            <div
              style={{
                fontFamily: "var(--font-body-family)",
                fontWeight: 300,
                fontSize: "1.7vw",
                lineHeight: "1.65",
                color: "rgba(245,240,232,0.52)",
              }}
            >
              Bespoke property proposals, follow-up emails, and a plain-language pipeline assistant — all AI-generated.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
