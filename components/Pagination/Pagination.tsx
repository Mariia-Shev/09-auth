import css from "./Pagination.module.css";
import ReactPaginateModule, { type ReactPaginateProps } from "react-paginate";
import type { ComponentType } from "react";
type WithDefault<T> = { default: T };
const ReactPaginate = ((
  ReactPaginateModule as unknown as WithDefault<
    ComponentType<ReactPaginateProps>
  >
).default ?? ReactPaginateModule) as ComponentType<ReactPaginateProps>;

interface PaginationProps {
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  totalPages,
  currentPage,
  onPageChange,
}: PaginationProps) {
  return (
    <ReactPaginate
      pageCount={totalPages}
      pageRangeDisplayed={5}
      marginPagesDisplayed={1}
      onPageChange={({ selected }) => onPageChange(selected + 1)}
      forcePage={currentPage - 1}
      containerClassName={css.pagination}
      activeClassName={css.active}
      nextLabel="→"
      previousLabel="←"
    />
  );
}
