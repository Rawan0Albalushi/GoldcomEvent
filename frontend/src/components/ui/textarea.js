import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "@/lib/utils";
function Textarea({ className, ...props }) {
    return (_jsx("textarea", { className: cn("flex min-h-28 w-full rounded-md border border-input bg-paper px-3 py-3 text-base text-foreground outline-none transition-colors placeholder:text-bronze/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50", className), ...props }));
}
export { Textarea };
