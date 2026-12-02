import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "@/lib/utils";
function Card({ className, ...props }) {
    return (_jsx("div", { className: cn("rounded-lg border border-border bg-paper text-card-foreground", className), ...props }));
}
function CardHeader({ className, ...props }) {
    return _jsx("div", { className: cn("flex flex-col gap-1.5 px-6 pt-6", className), ...props });
}
function CardTitle({ className, ...props }) {
    return _jsx("h2", { className: cn("font-display text-2xl font-semibold leading-tight", className), ...props });
}
function CardDescription({ className, ...props }) {
    return _jsx("p", { className: cn("text-base text-bronze", className), ...props });
}
function CardContent({ className, ...props }) {
    return _jsx("div", { className: cn("px-6 py-6", className), ...props });
}
function CardFooter({ className, ...props }) {
    return _jsx("div", { className: cn("flex items-center px-6 pb-6", className), ...props });
}
export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
