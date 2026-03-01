import React from "react"

export type SortDirection = "asc" | "desc"

export type Column<T> = {
  id: string
  header: string

  width: number
  minWidth?: number
  maxWidth?: number

  sortable?: boolean
  resizable?: boolean
  pinned?: "left" | "right"
  visible?: boolean

  renderCell: (row: T, rowIndex: number) => React.ReactNode

  renderEditor?: (
    value: unknown,
    onChange: (value: unknown) => void,
    row: T
  ) => React.ReactNode

  validate?: (value: unknown, row: T) => Promise<boolean>
}

export type SortState = {
  columnId: string
  direction: SortDirection
}

export type DataGridProps<T> = {
  data: T[]
  columns: Column<T>[]
  rowHeight?: number
}