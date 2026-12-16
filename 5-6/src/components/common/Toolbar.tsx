import { Search } from "./Search"
import { Select } from "./Select"

interface ToolbarProps {
  placeholder: string
  filter?: string
  searchValue?: string
  onSearchChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
}

export function Toolbar({
  placeholder,
  filter = "Все статусы",
  searchValue,
  onSearchChange,
}: ToolbarProps) {
  return (
    <div className="toolbar">
      <Search
        placeholder={placeholder}
        value={searchValue}
        onChange={onSearchChange}
      />
      <div className="filter-group">
        <Select>
          <option>{filter}</option>
          <option>В работе</option>
          <option>Завершённые</option>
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
