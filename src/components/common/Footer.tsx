type FooterProps = {
  landingPage?: boolean
}

function Footer({ landingPage = false }: FooterProps) {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 px-4 py-4 text-xs text-slate-400 sm:px-6 sm:py-5 sm:text-sm">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-center">
          &copy; 2026 DevFlow. All rights reserved.
        </p>
        <p className="text-center sm:text-right">
          {landingPage ? (
            <span>Built with React, TypeScript, Tailwind CSS and Vite.</span>
          ) : (
            <span className="inline-flex items-center gap-1.5 align-middle">
              <span>
                Designed &amp; Developed by{' '}
                <span className="font-medium text-slate-200">
                  gitpush_with.lokesh
                </span>
              </span>
              <a
                href="https://www.instagram.com/gitpush_with.lokesh/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit gitpush_with.lokesh on Instagram"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-800 hover:text-pink-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" />
                </svg>
              </a>
            </span>
          )}
        </p>
      </div>
    </footer>
  )
}

export default Footer
