import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

/**
 * Radix Themes の Button に合わせた見た目。
 * default = solid / secondary = soft / outline / ghost（どれも accent = Primary 系の色）
 * danger = 赤の solid / destructive = 赤の soft / warning = 黄色の solid
 * サイズは xs = Radix の size 1（24px）、default = size 2（32px）、lg = size 3（40px）
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none disabled:bg-muted disabled:text-muted-foreground/60 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // solid: indigo-9、hover は indigo-10。フォーカスは外側に 2px
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover aria-expanded:bg-primary-hover focus-visible:outline-offset-2",
        // soft: indigo-3 の面に indigo-11 の文字、hover は indigo-4
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary-hover aria-expanded:bg-secondary-hover",
        // outline: indigo-8 の枠に indigo-11 の文字
        outline:
          "border-primary-border bg-transparent text-primary-text hover:bg-secondary/60 aria-expanded:bg-secondary/60 disabled:border-input disabled:bg-transparent",
        // ghost: 文字だけ。hover で indigo-3
        ghost:
          "text-primary-text hover:bg-secondary aria-expanded:bg-secondary disabled:bg-transparent",
        // Radix の color="red" + solid: red-9 の塗りに白文字。削除など取り消せない操作に使う
        danger:
          "bg-danger text-danger-foreground hover:bg-danger-hover aria-expanded:bg-danger-hover focus-visible:outline-danger focus-visible:outline-offset-2",
        // Radix の color="amber" + solid: amber-9 の塗りに濃い文字（黄色に白文字は読めない）
        warning:
          "bg-warning text-warning-contrast hover:bg-warning-hover aria-expanded:bg-warning-hover focus-visible:outline-warning-border focus-visible:outline-offset-2",
        // Radix の color="red" + soft（薄い赤の面に赤文字）
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/15 dark:bg-destructive/15 dark:hover:bg-destructive/20",
        link: "text-primary-text underline-offset-4 hover:underline disabled:bg-transparent",
      },
      size: {
        default:
          "h-8 gap-2 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xs: "h-6 gap-1 rounded-sm px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1.5 rounded-md px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 gap-3 rounded-[calc(var(--radius)*1.5)] px-4 text-base has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        icon: "size-8",
        "icon-xs": "size-6 rounded-sm [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 rounded-md",
        "icon-lg": "size-10 rounded-[calc(var(--radius)*1.5)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
