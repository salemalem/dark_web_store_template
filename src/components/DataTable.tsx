interface Column {
  header: string
  key: string
  render?: (value: any, row: any) => React.ReactNode
}

interface DataTableProps {
  columns: Column[]
  data: any[]
  emptyMessage?: string
}

export default function DataTable({ columns, data, emptyMessage = 'No data available' }: DataTableProps) {
  if (data.length === 0) {
    return <p>{emptyMessage}</p>
  }

  return (
    <table border={1} cellPadding={8} cellSpacing={0}>
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key}>{col.header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, idx) => (
          <tr key={idx}>
            {columns.map((col) => (
              <td key={col.key}>
                {col.render ? col.render(row[col.key], row) : row[col.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
