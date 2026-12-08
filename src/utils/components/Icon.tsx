import 'material-symbols/outlined.css'

interface IconProps {
  name: string
  size?: number
  fill?: boolean
  weight?: number
  className?: string
}

export function MSIcon({
  name,
  size = 24,
  fill = false,
  weight = 400,
  className = ''
}: IconProps) {
  const opsz = Math.min(48, Math.max(20, size))

  return (
    <span
      className={`material-symbols-outlined select-none ${className}`}
      style={{
        fontSize: `${size}px`,
        fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' ${weight}, 'GRAD' 0, 'opsz' ${opsz}`
      }}
    >
      {name}
    </span>
  )
}
