import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import {
 Table,
 TableBody,
 TableCaption,
 TableCell,
 TableHead,
 TableHeader,
 TableRow,
} from '@/components/ui/table';
import { useGetTables } from '@/service/query';
import type { TableResponse } from '@/types';


interface TableDataProps {
 tableId?: string;
}

export default function TableData({ tableId }: TableDataProps) {
 const { data, isLoading, isError, error } = useGetTables(tableId!);

 if (isLoading) {
  return (
   <div className="flex items-center justify-center py-6">
    <Spinner />
   </div>
  );
 }

 if (isError) {
  return (
   <div className="max-w-2xl rounded-md border border-destructive/50 p-4 text-sm text-destructive">
    Failed to load table data{error instanceof Error ? `: ${error.message}` : '.'}
   </div>
  );
 }

 const tableItem: TableResponse | undefined = data?.data;
 const tableName = tableItem?.name?.trim() || 'Untitled Table';
 const keys = Array.isArray(tableItem?.keys) ? tableItem.keys : [];
 const tableRows = Array.isArray(tableItem?.data) ? tableItem.data : [];
 const hasData = tableRows.length > 0;
 const columnCount = Math.max(keys.length, 1);

 return (
  <div className="max-w-2xl space-y-3 pt-2 nodrag">
   <h1 className="text-lg font-semibold">{tableName}</h1>
   <Separator />

   <Table>
    <TableCaption>
     This table is dynamically generated from the selected component fields, and data is populated from the database.
    </TableCaption>
    <TableHeader>
     <TableRow>
      {keys.map((key, keyIdx) => (
       <TableHead key={`${key}-${keyIdx}`}>{key}</TableHead>
      ))}
     </TableRow>
    </TableHeader>
    <TableBody>
     {hasData ? (
      tableRows.map((row, rowIdx) => (
       <TableRow key={String(row.id ?? `tableRow_${rowIdx}`)}>
        {keys.map((key, keyIdx) => {
         const cellValue = row[key];
         return (
          <TableCell key={`${key}-${keyIdx}`}>
           {cellValue === null || cellValue === undefined ? '' : String(cellValue)}
          </TableCell>
         );
        })}
       </TableRow>
      ))
     ) : (
      <TableRow>
       <TableCell colSpan={columnCount} className="text-center text-muted-foreground">
        No table data found
       </TableCell>
      </TableRow>
     )}
    </TableBody>
   </Table>
  </div>
 );
}