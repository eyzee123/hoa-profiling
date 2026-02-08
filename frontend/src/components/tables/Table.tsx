import React from 'react';

interface TableProps<T> {
  data: T[];
  columns: Array<{
    header: string;
    accessor: keyof T;
    render?: (value: any) => React.ReactNode;
  }>;
  loading?: boolean;
  onRowClick?: (row: T) => void;
}

export const Table = React.forwardRef<HTMLTableElement, TableProps<any>>(
  ({ data, columns, loading = false, onRowClick }, ref) => {
    if (loading) {
      return <div className="text-center py-8">Loading...</div>;
    }

    if (data.length === 0) {
      return <div className="text-center py-8 text-gray-500">No data available</div>;
    }

    return (
      <div className="overflow-x-auto">
        <table
          ref={ref}
          className="w-full border-collapse border border-gray-200"
        >
          <thead className="bg-gray-100">
            <tr>
              {columns.map((col) => (
                <th
                  key={String(col.accessor)}
                  className="border border-gray-200 px-4 py-2 text-left font-semibold"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr
                key={idx}
                onClick={() => onRowClick?.(row)}
                className="hover:bg-gray-50 cursor-pointer"
              >
                {columns.map((col) => (
                  <td
                    key={String(col.accessor)}
                    className="border border-gray-200 px-4 py-2"
                  >
                    {col.render ? col.render(row[col.accessor]) : String(row[col.accessor])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
);

Table.displayName = 'Table';
