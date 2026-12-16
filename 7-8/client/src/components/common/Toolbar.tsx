import { Search } from "./Search"
import { Select } from "./Select"

interface ToolbarProps {
  placeholder: string
  filter?: string
  searchValue?: string
  onSearchChange?: (val: string) => void
  onFilterChange?: (filter: string) => void
  filterOptions?: string[]
}

export function Toolbar({
  placeholder,
  filter = "Все статусы",
  searchValue,
  onSearchChange,
  onFilterChange,
  filterOptions,
}: ToolbarProps) {
  const options = filterOptions || [filter, "В работе", "Завершённые"]

  return (
    <div className="toolbar">
      <Search
        placeholder={placeholder}
        value={searchValue}
        onChange={(e) => onSearchChange?.(e.target.value)}
      />
      <div className="filter-group">
        <Select onChange={(e) => onFilterChange?.(e.target.value)}>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </Select>
        <Select>
          <option>За всё время</option>
          <option>Сегодня</option>
          <option>Этот месяц</option>
        </Select>
      </div>
    </div>
  )
}

export default Toolbar
