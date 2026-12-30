import React from "react";
import { Slot } from "@radix-ui/react-slot";
import { LoaderCircle } from "lucide-react";

type ButtonProps = Omit<
  React.ComponentPropsWithRef<"button">,
  "size" | "children"
> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon" | "small-icon";
  loading?: boolean;
  fullWidth?: boolean;
  iconOnly?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  asChild?: boolean;
  children?: React.ReactNode;
};

const Button = ({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  iconOnly = false,
  startIcon,
  endIcon,
  asChild = false,
  disabled = false,
  className = "",
  children,
  onClick,
  ref,
  ...props
}: ButtonProps) => {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200",
    outline: "border border-gray-300 bg-transparent text-gray-900 hover:bg-gray-100",
    ghost: "text-gray-700 hover:bg-gray-100",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  const sizes = {
    sm: "h-8 px-3 text-sm",
    md: "h-10 px-4 text-sm",
    lg: "h-12 px-6 text-base",
    icon: "size-10",
    "small-icon": "size-8",
  };

  const buttonSize = iconOnly
    ? size === "sm"
      ? "size-8"
      : size === "lg"
        ? "size-12"
        : "size-10"
    : sizes[size];

  const Comp = asChild ? Slot : "button";

  const isDisabled = disabled || loading;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  };

  return (
    <Comp
      ref={ref}
      {...props}
      {...(asChild
        ? {
            "aria-disabled": isDisabled || undefined,
            onClick: handleClick,
          }
        : {
            type: props.type ?? "button",
            disabled: isDisabled,
            onClick: handleClick,
          })}
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${buttonSize}
        ${fullWidth ? "w-full" : ""}
        ${isDisabled && asChild ? "pointer-events-none opacity-50" : ""}
        ${className}
      `}
    >
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" />
      ) : (
        startIcon
      )}
      {!iconOnly && children}
      {!loading && !iconOnly && endIcon}
    </Comp>
  );
};

export default Button;