import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, act } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { useState } from "react"

import { Button } from "../components/common/Button"
import { Modal } from "../components/common/Modal"
import { DataTable } from "../components/common/DataTable"
import { Status } from "../components/common/Status"
import { Toolbar } from "../components/common/Toolbar"
import { Header } from "../components/layout/Header"
import { useDebouncedValue } from "../hooks/useDebouncedValue"

const mockNavigate = vi.fn()
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom")
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe("Common components and hooks", () => {
  it("useDebouncedValue delays updates until timer expires", () => {
    vi.useFakeTimers()
    function Probe() {
      const [val, setVal] = useState("a")
      const debounced = useDebouncedValue(val, 250)
      return (
        <div>
          <span data-testid="debounced">{debounced}</span>
          <button onClick={() => setVal("abc")}>change</button>
        </div>
      )
    }

    render(<Probe />)
    expect(screen.getByTestId("debounced")).toHaveTextContent("a")
    fireEvent.click(screen.getByText("change"))
    expect(screen.getByTestId("debounced")).toHaveTextContent("a")

    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(screen.getByTestId("debounced")).toHaveTextContent("abc")
    vi.useRealTimers()
  })

  it("Button applies variant classes and handles click", () => {
    const onClick = vi.fn()
    render(
      <Button variant="secondary" icon="plus" onClick={onClick}>
        Добавить
      </Button>
    )
    const btn = screen.getByRole("button", { name: "Добавить" })
    expect(btn).toHaveClass("button", "button-secondary")
    fireEvent.click(btn)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("Modal renders dialog with ARIA attributes and closes on Escape", () => {
    const onClose = vi.fn()
    const { rerender } = render(
      <Modal isOpen={false} title="Скрыто" onClose={onClose}>
        <p>Контент</p>
      </Modal>
    )
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()

    rerender(
      <Modal isOpen={true} title="Новая запись" onClose={onClose}>
        <p>Контент</p>
      </Modal>
    )
    const dialog = screen.getByRole("dialog", { name: "Новая запись" })
    expect(dialog).toHaveAttribute("aria-modal", "true")

    fireEvent.keyDown(window, { key: "Escape" })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it("DataTable renders headers, rows, and empty state", () => {
    const { rerender } = render(
      <DataTable headers={["Имя", "Авто"]} rows={[["Алексей", "BMW X3"]]} />
    )
    expect(screen.getByText("Имя")).toBeInTheDocument()
    expect(screen.getByText("BMW X3")).toBeInTheDocument()

    rerender(<DataTable headers={["Имя", "Авто"]} rows={[]} emptyMessage="Пусто" />)
    expect(screen.getByText("Пусто")).toBeInTheDocument()
  })

  it("Status renders badge with type class", () => {
    const { container } = render(<Status type="green">Готов</Status>)
    expect(screen.getByText("Готов")).toBeInTheDocument()
    expect(container.querySelector(".status-green")).toBeInTheDocument()
  })

  it("Toolbar forwards search and filter changes", () => {
    const onSearchChange = vi.fn()
    const onFilterChange = vi.fn()
    render(
      <Toolbar
        placeholder="Поиск..."
        filterValue="Все"
        filterOptions={["Все", "В работе"]}
        onSearchChange={onSearchChange}
        onFilterChange={onFilterChange}
      />
    )
    fireEvent.change(screen.getByPlaceholderText("Поиск..."), { target: { value: "Kia" } })
    expect(onSearchChange).toHaveBeenCalledWith("Kia")

    fireEvent.change(screen.getByLabelText("Фильтр по статусу"), { target: { value: "В работе" } })
    expect(onFilterChange).toHaveBeenCalledWith("В работе")
  })

  it("Header navigates to orders search on submit and focuses input on Ctrl+K", () => {
    mockNavigate.mockReset()
    render(
      <MemoryRouter>
        <Header onToggleMobileMenu={vi.fn()} />
      </MemoryRouter>
    )

    const input = screen.getByPlaceholderText("Быстрый поиск по заказам") as HTMLInputElement
    fireEvent.keyDown(window, { key: "k", ctrlKey: true })
    expect(document.activeElement).toBe(input)

    fireEvent.change(input, { target: { value: "ЗН-2481" } })
    fireEvent.submit(input.closest("form")!)
    expect(mockNavigate).toHaveBeenCalledWith("/orders?search=%D0%97%D0%9D-2481")
  })
})
