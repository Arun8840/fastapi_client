import {
  type CellData,
  type ColumnDef,
  createColumnHelper,
  type RowData,
} from "@tanstack/react-table";

import type { DataTableFeatures } from "./features";

export type TanstackColumnDef<
  TData extends RowData,
  TValue extends CellData = CellData,
> = ColumnDef<DataTableFeatures, TData, TValue>;

export function createDataTableColumnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>();
}
