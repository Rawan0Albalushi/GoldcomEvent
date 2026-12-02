import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function Field({ id, label, error, children }) {
    return (_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: id, children: label }), children, error ? (_jsx("p", { id: `${id}-error`, className: "field-error", children: error })) : null] }));
}
export function NumberField({ id, label, error, ...rest }) {
    return (_jsx(Field, { id: id, label: label, error: error, children: _jsx("input", { ...rest, id: id, type: "number", inputMode: "decimal", autoComplete: "off", "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined, onWheel: (event) => event.currentTarget.blur() }) }));
}
export function SelectField({ id, label, children, ...rest }) {
    return (_jsx(Field, { id: id, label: label, children: _jsx("select", { ...rest, id: id, children: children }) }));
}
