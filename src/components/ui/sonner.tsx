import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

/** Estilo unificado de notificaciones (liquid glass) para toda la web. */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast glass !rounded-lg !border-[var(--glass-border)] group-[.toaster]:text-foreground group-[.toaster]:shadow-float font-museo",
          title: "font-bold text-small",
          description: "group-[.toast]:text-muted-foreground !font-light text-meta",
          actionButton:
            "group-[.toast]:bg-gradient-brand group-[.toast]:text-primary-foreground !font-bold",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
          success: "!text-foreground [&_[data-icon]]:text-brand-nalon",
          error: "!text-foreground [&_[data-icon]]:text-destructive",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
