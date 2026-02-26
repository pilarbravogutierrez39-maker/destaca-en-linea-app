import { Toaster as Sonner, toast } from "sonner"

const Toaster = ({
  ...props
}) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      position="top-right"
      duration={4000}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-slate-900 group-[.toaster]:text-white group-[.toaster]:border-violet-500/30 group-[.toaster]:shadow-2xl",
          description: "group-[.toast]:text-slate-300",
          actionButton:
            "group-[.toast]:bg-violet-600 group-[.toast]:text-white",
          cancelButton:
            "group-[.toast]:bg-slate-800 group-[.toast]:text-slate-300",
          success: "group-[.toaster]:bg-slate-900 group-[.toaster]:border-emerald-500/50",
          error: "group-[.toaster]:bg-slate-900 group-[.toaster]:border-red-500/50",
        },
      }}
      {...props} />
  );
}

export { Toaster, toast }
