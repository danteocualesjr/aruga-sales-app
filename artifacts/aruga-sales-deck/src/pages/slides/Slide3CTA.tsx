export default function Slide3CTA() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg">
      {/* Subtle centre glow */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "60vw",
          height: "60vw",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 65%)",
          pointerEvents: "none",
        }}
      />

      {/* Vertical divider between left and right */}
      <div
        style={{
          position: "absolute",
          top: "12vh",
          left: "50%",
          width: "1px",
          height: "76vh",
          background: "rgba(201,168,76,0.18)",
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
          03
        </span>
      </div>

      {/* LEFT — live link */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "50%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingLeft: "7vw",
          paddingRight: "4vw",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-body-family)",
            fontWeight: 300,
            fontSize: "1.3vw",
            letterSpacing: "0.22em",
            color: "#C9A84C",
            textTransform: "uppercase",
            marginBottom: "3.5vh",
          }}
        >
          Live now
        </div>

        <div
          style={{
            fontFamily: "var(--font-display-family)",
            fontWeight: 600,
            fontSize: "4.8vw",
            lineHeight: "1.05",
            color: "#f5f0e8",
            marginBottom: "3vh",
            letterSpacing: "-0.01em",
          }}
        >
          The full app
          <br />
          is ready
        </div>

        <div
          style={{
            width: "4vw",
            height: "1px",
            background: "#C9A84C",
            marginBottom: "3vh",
          }}
        />

        <a
          href="https://aruga-sales-app.replit.app"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontFamily: "var(--font-body-family)",
            fontWeight: 300,
            fontSize: "1.8vw",
            color: "#C9A84C",
            textDecoration: "underline",
            textUnderlineOffset: "0.3em",
            letterSpacing: "0.04em",
            display: "inline-block",
            marginBottom: "2.5vh",
          }}
        >
          aruga-sales-app.replit.app
        </a>

        <div
          style={{
            fontFamily: "var(--font-body-family)",
            fontWeight: 300,
            fontSize: "1.7vw",
            lineHeight: "1.6",
            color: "rgba(245,240,232,0.45)",
            maxWidth: "36vw",
          }}
        >
          Open in any browser.
          <br />
          No login required for this prototype.
        </div>
      </div>

      {/* RIGHT — feature recap */}
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: "50%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingRight: "7vw",
          paddingLeft: "4vw",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-body-family)",
            fontWeight: 300,
            fontSize: "1.3vw",
            letterSpacing: "0.22em",
            color: "rgba(245,240,232,0.35)",
            textTransform: "uppercase",
            marginBottom: "4vh",
          }}
        >
          What's inside
        </div>

        {/* Feature row 1 */}
        <div style={{ marginBottom: "3.5vh" }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "1.2vw",
              marginBottom: "0.8vh",
            }}
          >
            <div
              style={{
                width: "1.5vw",
                height: "1px",
                background: "#C9A84C",
                flexShrink: 0,
                marginBottom: "0.4vh",
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-display-family)",
                fontWeight: 600,
                fontSize: "2.2vw",
                color: "#f5f0e8",
              }}
            >
              Lead Command Center
            </div>
          </div>
          <div
            style={{
              fontFamily: "var(--font-body-family)",
              fontWeight: 300,
              fontSize: "1.6vw",
              lineHeight: "1.5",
              color: "rgba(245,240,232,0.45)",
              paddingLeft: "2.7vw",
            }}
          >
            Pipeline dashboard with search, filters, and score cards
          </div>
        </div>

        {/* Feature row 2 */}
        <div style={{ marginBottom: "3.5vh" }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "1.2vw",
              marginBottom: "0.8vh",
            }}
          >
            <div
              style={{
                width: "1.5vw",
                height: "1px",
                background: "#C9A84C",
                flexShrink: 0,
                marginBottom: "0.4vh",
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-display-family)",
                fontWeight: 600,
                fontSize: "2.2vw",
                color: "#f5f0e8",
              }}
            >
              Activity Timeline
            </div>
          </div>
          <div
            style={{
              fontFamily: "var(--font-body-family)",
              fontWeight: 300,
              fontSize: "1.6vw",
              lineHeight: "1.5",
              color: "rgba(245,240,232,0.45)",
              paddingLeft: "2.7vw",
            }}
          >
            Full history per lead, auto-tracked stage changes
          </div>
        </div>

        {/* Feature row 3 */}
        <div style={{ marginBottom: "3.5vh" }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "1.2vw",
              marginBottom: "0.8vh",
            }}
          >
            <div
              style={{
                width: "1.5vw",
                height: "1px",
                background: "#C9A84C",
                flexShrink: 0,
                marginBottom: "0.4vh",
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-display-family)",
                fontWeight: 600,
                fontSize: "2.2vw",
                color: "#f5f0e8",
              }}
            >
              AI Proposal Generator
            </div>
          </div>
          <div
            style={{
              fontFamily: "var(--font-body-family)",
              fontWeight: 300,
              fontSize: "1.6vw",
              lineHeight: "1.5",
              color: "rgba(245,240,232,0.45)",
              paddingLeft: "2.7vw",
            }}
          >
            Bespoke 5-section proposals, ready to send in one click
          </div>
        </div>

        {/* Feature row 4 */}
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "1.2vw",
              marginBottom: "0.8vh",
            }}
          >
            <div
              style={{
                width: "1.5vw",
                height: "1px",
                background: "#C9A84C",
                flexShrink: 0,
                marginBottom: "0.4vh",
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-display-family)",
                fontWeight: 600,
                fontSize: "2.2vw",
                color: "#f5f0e8",
              }}
            >
              AI Email + Assistant
            </div>
          </div>
          <div
            style={{
              fontFamily: "var(--font-body-family)",
              fontWeight: 300,
              fontSize: "1.6vw",
              lineHeight: "1.5",
              color: "rgba(245,240,232,0.45)",
              paddingLeft: "2.7vw",
            }}
          >
            Follow-up email drafts and a plain-language pipeline Q&amp;A
          </div>
        </div>
      </div>
    </div>
  );
}
