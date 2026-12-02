import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "@/lib/utils";
function Label({ className, ...props }) {
    return _jsx("label", { className: cn("text-sm font-medium text-bronze", className), ...props });
}
export { Label };
