import { parseAsInteger, useQueryState } from "nuqs";

interface UseDataTablePaginationOptions {
  initialPageSize?: number;
}

export const useDataTablePagination = ({
  initialPageSize = 8,
}: UseDataTablePaginationOptions = {}) => {
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(initialPageSize),
  );

  return { page, pageSize, setPage, setPageSize };
};
