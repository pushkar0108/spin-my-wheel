import { Html, Head, Main, NextScript } from 'next/document';
import Script from 'next/script';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* Inter under its real family name — the wheel canvas draws its
            labels with `font: ... Inter` and can't use next/font's hashed name */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </Head>
      <body>
        <Main />
        <NextScript />
        {/* Buy Me a Coffee floating widget. Its bundle waits on a
            `DOMContentLoaded` listener registered at execution time, so it
            must run while the document is still parsing (beforeInteractive,
            only valid in _document.js) — afterInteractive/lazyOnload inject
            it too late, after that event has already fired, and the widget
            silently never mounts. */}
        <Script
          id="bmc-widget"
          data-name="BMC-Widget"
          data-cfasync="false"
          src="https://cdnjs.buymeacoffee.com/1.0.0/widget.prod.min.js"
          data-id="picker_wheel"
          data-description="Support me on Buy me a coffee!"
          data-message="Buy me a Coffee!"
          data-color="#5F7FFF"
          data-position="Right"
          data-x_margin="18"
          data-y_margin="18"
          strategy="beforeInteractive"
        />
      </body>
    </Html>
  );
}
