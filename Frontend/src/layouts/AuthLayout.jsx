import { Outlet } from "react-router-dom";
import { Activity } from "lucide-react";
import Logo from "../components/ui/Logo";

const AUTH_STYLES = `
  /* =========================================
     SWEETY - LUXURY AUTHENTICATION LAYOUT
     ========================================= */

  .auth-layout {
    --teal-950: #0a2d2b;
    --teal-900: #103f3c;
    --teal-800: #134e4a;
    --teal-700: #0f625a;
    --teal-400: #2dd4bf;
    --teal-200: #99f6e4;
    --surface-bg: #f1f5f4;
    --surface-card: #ffffff;
    --border-subtle: rgba(16, 63, 60, 0.08);
    --border-strong: rgba(16, 63, 60, 0.14);

    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 100vh;
    min-height: 100dvh;
    padding: 20px;
    background:
      radial-gradient(circle at 15% 15%, rgba(45, 212, 191, 0.09), transparent 45%),
      radial-gradient(circle at 85% 85%, rgba(15, 98, 90, 0.07), transparent 45%),
      var(--surface-bg);
    box-sizing: border-box;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  .auth-layout *,
  .auth-layout *::before,
  .auth-layout *::after {
    box-sizing: border-box;
  }

  /* Main authentication frame */
  .auth-frame {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    width: 100%;
    max-width: 1720px;
    min-height: calc(100vh - 40px);
    min-height: calc(100dvh - 40px);
    overflow: hidden;
    background: var(--surface-card);
    border: 1px solid var(--border-subtle);
    border-radius: 30px;
    box-shadow:
      0 30px 90px -20px rgba(10, 45, 43, 0.12),
      0 8px 24px -8px rgba(10, 45, 43, 0.05),
      inset 0 1px 0 rgba(255, 255, 255, 0.9);
  }

  /* =========================================
     LEFT - LUXURY BRANDING PANEL
     ========================================= */

  .auth-brand-panel {
    position: relative;
    display: none;
    flex-direction: column;
    justify-content: space-between;
    min-width: 0;
    margin: 12px;
    padding: clamp(36px, 4.2vw, 76px);
    overflow: hidden;
    border-radius: 22px;
    color: #ffffff;
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.14),
      0 20px 50px -20px rgba(10, 45, 43, 0.45);
    background:
      radial-gradient(
        circle at 86% 84%,
        rgba(45, 212, 191, 0.22),
        transparent 44%
      ),
      radial-gradient(
        circle at 12% 10%,
        rgba(153, 246, 228, 0.08),
        transparent 38%
      ),
      linear-gradient(
        150deg,
        var(--teal-950) 0%,
        var(--teal-900) 42%,
        var(--teal-800) 76%,
        var(--teal-700) 100%
      );
  }

  /* Architectural fine concentric rings */
  .auth-brand-panel::before {
    content: "";
    position: absolute;
    right: -220px;
    bottom: -260px;
    width: 660px;
    aspect-ratio: 1;
    border: 1px solid rgba(255, 255, 255, 0.09);
    border-radius: 50%;
    box-shadow:
      0 0 0 60px rgba(255, 255, 255, 0.025),
      0 0 0 120px rgba(255, 255, 255, 0.018),
      0 0 0 190px rgba(45, 212, 191, 0.02);
    pointer-events: none;
  }

  /* Delicate top ambient sheen */
  .auth-brand-panel::after {
    content: "";
    position: absolute;
    top: 0;
    left: 12%;
    right: 12%;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(153, 246, 228, 0.35),
      transparent
    );
    pointer-events: none;
  }

  .auth-brand-logo {
    position: relative;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    width: fit-content;
  }

  .auth-brand-content {
    position: relative;
    z-index: 2;
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    padding-block: 56px;
  }

  .auth-brand-accent {
    width: 40px;
    height: 2px;
    margin-bottom: 28px;
    border-radius: 999px;
    background: linear-gradient(
      90deg,
      var(--teal-400),
      rgba(153, 246, 228, 0.15)
    );
  }

  .auth-brand-heading {
    max-width: 580px;
    margin: 0;
    font-size: clamp(46px, 4.3vw, 80px);
    font-weight: 600;
    line-height: 1.08;
    letter-spacing: -0.045em;
    color: #f8faf9;
    text-wrap: balance;
  }

  .auth-brand-heading span {
    background: linear-gradient(120deg, #ffffff 30%, #99f6e4 100%);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  /* Subtle floating glucose icon */
  .auth-brand-decoration {
    position: absolute;
    right: -36px;
    bottom: -24px;
    width: 62%;
    height: auto;
    color: rgba(153, 246, 228, 0.11);
    filter: drop-shadow(0 0 28px rgba(45, 212, 191, 0.12));
    pointer-events: none;
  }

  /* Subtle bottom glass indicator dot (no text clutter) */
  .auth-brand-footer {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .auth-pulse-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--teal-400);
    box-shadow: 0 0 0 6px rgba(45, 212, 191, 0.14);
    animation: authPulse 2.8s ease-in-out infinite;
  }

  .auth-brand-rule {
    height: 1px;
    width: 48px;
    background: linear-gradient(
      90deg,
      rgba(153, 246, 228, 0.45),
      transparent
    );
  }

  @keyframes authPulse {
    0%, 100% {
      transform: scale(1);
      box-shadow: 0 0 0 5px rgba(45, 212, 191, 0.14);
    }
    50% {
      transform: scale(1.1);
      box-shadow: 0 0 0 10px rgba(45, 212, 191, 0.04);
    }
  }

  /* =========================================
     RIGHT - AUTHENTICATION FORM PANEL
     ========================================= */

  .auth-form-panel {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-width: 0;
    padding: clamp(28px, 5vw, 84px);
    background: var(--surface-card);
  }

  .auth-form-container {
    width: 100%;
    max-width: 420px;
    margin-inline: auto;
    animation: authFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  @keyframes authFadeUp {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .auth-mobile-logo {
    display: block;
    margin-bottom: 36px;
  }

  /* Polished form controls & luxury focus rings */
  .auth-form-container input,
  .auth-form-container select,
  .auth-form-container textarea {
    min-height: 50px;
    font-size: 16px;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      background-color 0.2s ease;
  }

  .auth-form-container input:focus,
  .auth-form-container select:focus,
  .auth-form-container textarea:focus {
    outline: none;
    border-color: var(--teal-700);
    box-shadow: 0 0 0 4px rgba(15, 98, 90, 0.1);
  }

  .auth-form-container button[type="submit"] {
    min-height: 50px;
    transition:
      transform 0.18s ease,
      box-shadow 0.22s ease,
      background-color 0.22s ease,
      opacity 0.2s ease;
  }

  .auth-form-container button[type="submit"]:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 12px 26px -10px rgba(16, 63, 60, 0.38);
  }

  .auth-form-container button[type="submit"]:active:not(:disabled) {
    transform: translateY(0);
  }

  /* =========================================
     SMALL MOBILE DEVICES (< 375px)
     ========================================= */

  @media (max-width: 374px) {
    .auth-layout {
      padding: 0;
      background: var(--surface-card);
    }

    .auth-frame {
      min-height: 100vh;
      min-height: 100dvh;
      border: 0;
      border-radius: 0;
      box-shadow: none;
    }

    .auth-form-panel {
      padding: 24px 20px;
    }

    .auth-mobile-logo {
      margin-bottom: 28px;
    }

    .auth-form-container input,
    .auth-form-container button[type="submit"] {
      min-height: 48px;
    }
  }

  /* =========================================
     MODERN MOBILE DEVICES (375px - 639px)
     ========================================= */

  @media (min-width: 375px) and (max-width: 639px) {
    .auth-layout {
      padding: 0;
      background: var(--surface-card);
    }

    .auth-frame {
      min-height: 100vh;
      min-height: 100dvh;
      border: 0;
      border-radius: 0;
      box-shadow: none;
    }

    .auth-form-panel {
      padding: 36px 28px;
    }

    .auth-mobile-logo {
      margin-bottom: 32px;
    }
  }

  /* =========================================
     TABLETS (640px - 1023px)
     ========================================= */

  @media (min-width: 640px) and (max-width: 1023px) {
    .auth-layout {
      padding: 28px;
    }

    .auth-frame {
      max-width: 640px;
      min-height: auto;
      border-radius: 30px;
      box-shadow:
        0 28px 80px -20px rgba(10, 45, 43, 0.14),
        0 4px 16px rgba(10, 45, 43, 0.04);
    }

    .auth-form-panel {
      padding: 56px 52px;
    }

    .auth-form-container {
      max-width: 440px;
    }
  }

  /* =========================================
     LAPTOPS & DESKTOPS (1024px+)
     ========================================= */

  @media (min-width: 1024px) {
    .auth-frame {
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    }

    .auth-brand-panel {
      display: flex;
    }

    .auth-mobile-logo {
      display: none;
    }

    .auth-form-container {
      max-width: 420px;
    }
  }

  /* =========================================
     LARGE DESKTOPS (1440px+)
     ========================================= */

  @media (min-width: 1440px) {
    .auth-brand-panel {
      padding: 68px;
    }

    .auth-form-container {
      max-width: 450px;
    }
  }

  /* =========================================
     FULL HD MONITORS (1920px+ & height >= 900px)
     ========================================= */

  @media (min-width: 1920px) and (min-height: 900px) {
    .auth-layout {
      padding: 40px;
    }

    .auth-frame {
      max-width: 1800px;
      min-height: calc(100vh - 80px);
      min-height: calc(100dvh - 80px);
    }

    .auth-brand-panel {
      padding: 84px;
    }

    .auth-form-container {
      max-width: 490px;
    }

    .auth-form-container input,
    .auth-form-container button[type="submit"] {
      min-height: 54px;
    }
  }

  /* =========================================
     QHD, ULTRAWIDE & 4K / TV DISPLAYS (2560px+)
     ========================================= */

  @media (min-width: 2560px) and (min-height: 1200px) {
    .auth-layout {
      padding: 64px;
    }

    .auth-frame {
      max-width: 2280px;
      min-height: min(78vh, 1300px);
      border-radius: 40px;
    }

    .auth-brand-panel {
      margin: 18px;
      padding: 104px;
      border-radius: 28px;
    }

    .auth-brand-heading {
      font-size: 96px;
    }

    .auth-form-container {
      max-width: 560px;
    }

    .auth-form-container h1 {
      font-size: 44px;
    }

    .auth-form-container input,
    .auth-form-container button[type="submit"] {
      min-height: 60px;
      font-size: 17px;
    }
  }

  /* =========================================
     SHORT SCREENS / LANDSCAPE MOBILE
     ========================================= */

  @media (max-height: 650px) {
    .auth-form-panel {
      justify-content: flex-start;
      padding-block: 28px;
    }

    .auth-brand-content {
      padding-block: 32px;
    }

    .auth-mobile-logo {
      margin-bottom: 20px;
    }
  }

  /* =========================================
     ACCESSIBILITY
     ========================================= */

  @media (prefers-reduced-motion: reduce) {
    .auth-layout *,
    .auth-layout *::before,
    .auth-layout *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`;

export default function AuthLayout() {
  return (
    <>
      <style>{AUTH_STYLES}</style>

      <main className="auth-layout">
        <div className="auth-frame">
          {/* Desktop branding panel */}
          <aside className="auth-brand-panel">
            <div className="auth-brand-logo">
              <Logo light />
            </div>

            <div className="auth-brand-content">
              <div className="auth-brand-accent" aria-hidden="true" />
              <h2 className="auth-brand-heading">
                Your glucose,
                <br />
                <span>in focus.</span>
              </h2>
            </div>

            <div className="auth-brand-footer" aria-hidden="true">
              <span className="auth-pulse-dot" />
              <span className="auth-brand-rule" />
            </div>

            <Activity
              className="auth-brand-decoration"
              strokeWidth={0.55}
              aria-hidden="true"
            />
          </aside>

          {/* Authentication form panel */}
          <section className="auth-form-panel">
            <div className="auth-form-container">
              {/* Mobile and tablet logo */}
              <div className="auth-mobile-logo">
                <Logo />
              </div>

              {/* Login or registration route */}
              <Outlet />
            </div>
          </section>
        </div>
      </main>
    </>
  );
}