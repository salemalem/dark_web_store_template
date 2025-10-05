interface PageHeaderProps {
  title: string
  links?: Array<{ href: string; label: string }>
}

export default function PageHeader({ title, links }: PageHeaderProps) {
  return (
    <>
      <h1>{title}</h1>
      {links && links.length > 0 && (
        <p>
          {links.map((link, index) => (
            <span key={link.href}>
              {index > 0 && ' | '}
              <a href={link.href}>{link.label}</a>
            </span>
          ))}
        </p>
      )}
      <hr />
    </>
  )
}
