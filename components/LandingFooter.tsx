export default function LandingFooter() {
  return (
    <footer className="py-12 px-6 border-t border-neutral-800">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-neutral-500">
        <div>
          Device frames by{" "}
          <a
            href="https://www.figma.com/community/file/1385750092097680498"
            target="_blank"
            rel="noopener noreferrer"
            className="text-neutral-400 hover:text-white transition-colors"
          >
            keeyeny
          </a>{" "}
          (CC BY 4.0)
        </div>
        <div className="flex items-center gap-6">
          <a
            href="mailto:hello@mocked.live"
            className="hover:text-white transition-colors"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
