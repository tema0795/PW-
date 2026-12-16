import { Icon } from "./Icon"

interface SearchProps {
  placeholder?: string
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  className?: string
}

export function Search({
  placeholder = "Поиск",
  value,
  onChange,
  className = "",
}: SearchProps) {
  return (
    <label className={`search ${className}`.trim()}>
      <Icon name="search" size={17} />
      <input placeholder={placeholder} value={value} onChange={onChange} />
    </label>
  )
}

export default Search
