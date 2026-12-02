import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "@/lib/utils";
function Table({ className, ...props }) {
    return (_jsx("div", { className: "w-full overflow-x-auto [scrollbar-width:thin]", children: _jsx("table", { className: cn("w-full caption-bottom text-sm", className), ...props }) }));
}
function TableHeader({ className, ...props }) {
    return _jsx("thead", { className: cn("bg-ivory [&_tr]:border-b [&_tr]:border-border", className), ...props });
}
function TableBody({ className, ...props }) {
    return _jsx("tbody", { className: cn("[&_tr:last-child]:border-0", className), ...props });
}
function TableRow({ className, ...props }) {
    return _jsx("tr", { className: cn("border-b border-border transition-colors hover:bg-secondary/45", className), ...props });
}
function TableHead({ className, ...props }) {
    return (_jsx("th", { className: cn("h-11 px-4 text-start align-middle text-sm font-medium whitespace-nowrap text-bronze", className), ...props }));
}
function TableCell({ className, ...props }) {
    return _jsx("td", { className: cn("px-4 py-3 text-start align-middle text-sm", className), ...props });
}
export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow };
