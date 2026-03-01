import { DataGrid } from "./components/DataGrid/DataGrid"

type Person = {
  id: number
  name: string
  age: number
  email: string
}

const data: Person[] = Array.from({ length: 50000 }, (_, i) => ({
  id: i + 1,
  name: `User ${i + 1}`,
  age: Math.floor(Math.random() * 60) + 18,
  email: `user${i + 1}@example.com`,
}))

export default function App() {
  return (
    <div style={{ padding: 20 }}>
      <h1>DataGrid Demo</h1>

      <DataGrid
        columns={[
          {
            id: "id",
            header: "ID",
            width: 100,
            sortable: true,
            renderCell: (row) => row.id,
          },
          {
            id: "name",
            header: "Name",
            width: 200,
            sortable: true,
            renderCell: (row) => row.name,
          },
          {
            id: "age",
            header: "Age",
            width: 120,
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
        ]}
        data={data}
        height={500}
      />
    </div>
  )
}