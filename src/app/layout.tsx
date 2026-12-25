import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "FDAI Portfolio", template: "%s | FDAI Portfolio" },
  description: "Evidence-backed catalogue of Forward-Deployed AI Lab projects. Synthetic data only in this slice.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to main content</a>
        <header>
          <strong className="wordmark">marmigrace</strong>
          <nav aria-label="Primary">
            <a href="/">Catalogue</a>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer>
          <p>All content in this slice is synthetic. Status comes from validated manifests and dated evidence.</p>
        </footer>
      </body>
    </html>
  );
}
