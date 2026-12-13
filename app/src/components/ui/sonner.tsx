import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = (props: ToasterProps) => (
  <Sonner
    theme="dark"
    position="top-center"
    toastOptions={{
      classNames: {
        toast: "!glass !rounded-2xl !border-0 !text-ink !font-sans",
      },
    }}
    {...props}
  />
)

export { Toaster }
