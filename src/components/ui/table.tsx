import * as React from "react"

import { cn } from "@/lib/utils"

const Table = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement>
>(({ className, ...props }, ref) => (
<<<<<<< HEAD
  <div
    className="relative w-full overflow-x-auto"
    tabIndex={0}
    role="region"
    aria-label="Data table"
  >
    <table
      ref={ref}
      className={cn("w-full caption-bottom text-sm tabular-data", className)}
=======
  <div className="relative w-full overflow-auto">
    <table
      ref={ref}
      className={cn("w-full caption-bottom text-sm", className)}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      {...props}
    />
  </div>
))
Table.displayName = "Table"

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
<<<<<<< HEAD
  <thead
    ref={ref}
    className={cn("bg-secondary/60 [&_tr]:border-b [&_tr]:border-border", className)}
    {...props}
  />
=======
  <thead ref={ref} className={cn("[&_tr]:border-b", className)} {...props} />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
))
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn("[&_tr:last-child]:border-0", className)}
    {...props}
  />
))
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn(
<<<<<<< HEAD
      "border-t border-border bg-secondary/40 font-medium [&>tr]:last:border-b-0",
=======
      "border-t bg-muted/50 font-medium [&>tr]:last:border-b-0",
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      className
    )}
    {...props}
  />
))
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
<<<<<<< HEAD
      "border-b border-border transition-colors duration-150 hover:bg-secondary/45 data-[state=selected]:bg-secondary",
=======
      "border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      className
    )}
    {...props}
  />
))
TableRow.displayName = "TableRow"

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
<<<<<<< HEAD
    scope="col"
    className={cn(
      "h-11 px-4 text-left align-middle text-xs font-semibold uppercase tracking-wider text-muted-foreground [&:has([role=checkbox])]:pr-0",
=======
    className={cn(
      "h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0",
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      className
    )}
    {...props}
  />
))
TableHead.displayName = "TableHead"

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
<<<<<<< HEAD
    className={cn("px-4 py-3.5 align-middle [&:has([role=checkbox])]:pr-0", className)}
=======
    className={cn("p-4 align-middle [&:has([role=checkbox])]:pr-0", className)}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    {...props}
  />
))
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
<<<<<<< HEAD
    className={cn("mt-3 text-sm text-muted-foreground", className)}
=======
    className={cn("mt-4 text-sm text-muted-foreground", className)}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    {...props}
  />
))
TableCaption.displayName = "TableCaption"

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
