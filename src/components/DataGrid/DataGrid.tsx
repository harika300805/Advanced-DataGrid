import  { useMemo, useRef, useState } from "react"
import type { Column, SortState } from "./type"

type DataGridProps<T> = {
  columns: Column<T>[]
  data: T[]
  rowHeight?: number
  height?: number
}

export function DataGrid<T>({
  columns,
  data,
  rowHeight = 40,
  height = 400,
}: DataGridProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null)

  // Internal column state (for resizing)
  const [internalColumns, setInternalColumns] =
    useState(columns)

  // Multi-column sort state
  const [sortState, setSortState] =
    useState<SortState[]>([])

  // Scroll position
  const [scrollTop, setScrollTop] = useState(0)

  const [focusedCell, setFocusedCell] = useState<{
  rowIndex: number
  colIndex: number
} | null>(null)
  // Handle scroll
  const handleScroll = () => {
    if (containerRef.current) {
      setScrollTop(containerRef.current.scrollTop)
    }
  }

  // ---------- SORTED DATA ----------
  const sortedData = useMemo(() => {
    if (sortState.length === 0) return data

    const sorted = [...data]

    sorted.sort((a, b) => {
      for (const sort of sortState) {
        const column = internalColumns.find(
          (col) => col.id === sort.columnId
        )

        if (!column) continue

        const aValue =
          column.renderCell(a, 0) ?? ""
        const bValue =
          column.renderCell(b, 0) ?? ""

        if (aValue < bValue) {
          return sort.direction === "asc"
            ? -1
            : 1
        }

        if (aValue > bValue) {
          return sort.direction === "asc"
            ? 1
            : -1
        }
      }

      return 0
    })

    return sorted
  }, [data, sortState, internalColumns])

  // ---------- VIRTUALIZATION ----------
  const totalHeight = sortedData.length * rowHeight
  const visibleRowCount =
    Math.ceil(height / rowHeight) + 5

  const startIndex = Math.floor(
    scrollTop / rowHeight
  )

  const endIndex = Math.min(
    startIndex + visibleRowCount,
    sortedData.length
  )

  const visibleRows = sortedData.slice(
    startIndex,
    endIndex
  )

  return (
    <div
      className="border overflow-auto"
      style={{ height }}
      ref={containerRef}
      onScroll={handleScroll}
    >
      <div
        style={{
          height: totalHeight,
          position: "relative",
        }}
      >
        {/* ---------- HEADER ---------- */}
        <div className="sticky top-0 z-40 bg-gray-100 border-b flex">
          {internalColumns.map((col, colIndex) => (
            <div
              key={col.id}
              onClick={(e) => {
                if (!col.sortable) return

                setSortState((prev) => {
                  const existing =
                    prev.find(
                      (s) =>
                        s.columnId === col.id
                    )

                  // SHIFT = multi-sort
                  if (e.shiftKey) {
                    if (!existing) {
                      return [
                        ...prev,
                        {
                          columnId: col.id,
                          direction: "asc",
                        },
                      ]
                    }

                    if (
                      existing.direction ===
                      "asc"
                    ) {
                      return prev.map((s) =>
                        s.columnId === col.id
                          ? {
                              ...s,
                              direction: "desc",
                            }
                          : s
                      )
                    }

                    return prev.filter(
                      (s) =>
                        s.columnId !== col.id
                    )
                  }

                  // Normal click
                  if (!existing) {
                    return [
                      {
                        columnId: col.id,
                        direction: "asc",
                      },
                    ]
                  }

                  if (
                    existing.direction === "asc"
                  ) {
                    return [
                      {
                        columnId: col.id,
                        direction: "desc",
                      },
                    ]
                  }

                  return []
                })
              }}
              className={`
  relative px-4 py-2 font-semibold border-r shrink-0
  cursor-pointer select-none flex items-center
  ${colIndex === 0 ? "sticky left-0 z-30 bg-gray-100 shadow-[2px_0_5px_rgba(0,0,0,0.1)]" : ""}
`}
            >
              <div className="flex items-center gap-1">
                <span>{col.header}</span>

                {(() => {
                  const index =
                    sortState.findIndex(
                      (s) =>
                        s.columnId === col.id
                    )

                  if (index === -1)
                    return null

                  const direction =
                    sortState[index].direction

                  return (
                    <span className="text-xs flex items-center gap-1">
                      {direction === "asc"
                        ? "▲"
                        : "▼"}
                      {sortState.length >
                        1 && (
                        <span className="text-[10px]">
                          {index + 1}
                        </span>
                      )}
                    </span>
                  )
                })()}
              </div>

              {/* Resize Handle */}
              <div
                onMouseDown={(e) => {
                  e.stopPropagation()

                  const startX =
                    e.clientX
                  const startWidth =
                    col.width

                  const handleMouseMove = (
                    moveEvent: MouseEvent
                  ) => {
                    const newWidth =
                      startWidth +
                      (moveEvent.clientX -
                        startX)

                    setInternalColumns(
                      (prev) =>
                        prev.map((c) =>
                          c.id === col.id
                            ? {
                                ...c,
                                width:
                                  Math.max(
                                    50,
                                    newWidth
                                  ),
                              }
                            : c
                        )
                    )
                  }

                  const handleMouseUp =
                    () => {
                      document.removeEventListener(
                        "mousemove",
                        handleMouseMove
                      )
                      document.removeEventListener(
                        "mouseup",
                        handleMouseUp
                      )
                    }

                  document.addEventListener(
                    "mousemove",
                    handleMouseMove
                  )
                  document.addEventListener(
                    "mouseup",
                    handleMouseUp
                  )
                }}
                className="absolute right-0 top-0 h-full w-1 cursor-col-resize"
              />
            </div>
          ))}
        </div>

        {/* ---------- ROWS ---------- */}
        {visibleRows.map((row, rowIndex) => {
          const actualIndex =
            startIndex + rowIndex

          return (
            <div
              key={actualIndex}
              className="flex border-b"
              style={{
                position: "absolute",
                top:
                  actualIndex *
                  rowHeight,
                height: rowHeight,
                width: "100%",
              }}
            >
              {internalColumns.map((col, colIndex) => (
  <div
    key={col.id}
    tabIndex={0}
    onClick={() =>
      setFocusedCell({
        rowIndex: actualIndex,
        colIndex,
      })
    }
    className={`
      px-4 py-2 border-r shrink-0 flex items-center
      ${colIndex === 0 ? "sticky left-0 z-20 bg-white shadow-[2px_0_5px_rgba(0,0,0,0.05)]" : ""}
      ${
        focusedCell?.rowIndex === actualIndex &&
        focusedCell?.colIndex === colIndex
          ? "outline-2 outline-blue-500"
          : ""
      }
    `}
    style={{ width: col.width }}
  >
                  {col.renderCell(
                    row,
                    actualIndex
                  )}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}