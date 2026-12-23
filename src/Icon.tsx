const icons = import.meta.glob<string>('./icons/*.svg', {
  eager: true, query: '?url', import: 'default',
})

export default function Icon({ name, className = 'size-5' }: { name: string; className?: string }) {
  const url = icons[`./icons/${name}.svg`]
  return (
    <span aria-hidden="true" className={`inline-block shrink-0 bg-current ${className}`}
      style={{ mask: `url("${url}") center / contain no-repeat` }} />
  )
}
