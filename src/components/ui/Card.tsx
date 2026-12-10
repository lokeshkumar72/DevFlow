import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string
  description?: string
  footer?: ReactNode
  children: ReactNode
}

function Card({
  title,
  description,
  footer,
  children,
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-xl border border-slate-800 bg-slate-900 shadow-sm ${className}`}
      {...props}
    >
      {(title || description) && (
        <div className="border-b border-slate-800 px-5 py-4">
          {title && (
            <h3 className="text-lg font-semibold text-white">{title}</h3>
          )}

          {description && (
            <p className="mt-1 text-sm text-slate-400">{description}</p>
          )}
        </div>
      )}

      <div className="p-5">{children}</div>

      {footer && (
        <div className="border-t border-slate-800 px-5 py-4">
          {footer}
        </div>
      )}
    </div>
  )
}

export default Card
