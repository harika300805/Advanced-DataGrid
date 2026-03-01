import type { Meta, StoryObj } from "@storybook/react"
import { DataGrid } from "./DataGrid"
import type { Column } from "./type"

type Person = {
  id: number
  name: string
  age: number
  email: string
}

const data: Person[] = Array.from({ length: 50000 }, (_, i) => ({
  id: i + 1,
  name: `Person ${i + 1}`,
  age: 20 + (i % 10),
  email: `person${i + 1}@example.com`,
}))

const columns: Column<Person>[] = [
  {
    id: "id",
    header: "ID",
    width: 80,
    sortable: true,
    renderCell: (row) => row.id,
  },
  {
    id: "name",
    header: "Name",
    width: 150,
    sortable: true,
    renderCell: (row) => row.name,
  },
  {
    id: "age",
    header: "Age",
    width: 100,
    sortable: true,
    renderCell: (row) => row.age,
  },
  {
    id: "email",
    header: "Email",
    width: 250,
    sortable: true,
    renderCell: (row) => row.email,
  },
]

const meta: Meta<typeof DataGrid<Person>> = {
  title: "Components/DataGrid",
  component: DataGrid<Person>,
}

export default meta

type Story = StoryObj<typeof DataGrid<Person>>

export const Default: Story = {
  args: {
    data,
    columns,
  },
}