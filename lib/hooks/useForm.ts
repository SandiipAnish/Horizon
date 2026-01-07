// lib/hooks/useForm.ts
import { useForm as useReactHookForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

export function useForm<T extends z.ZodType<any, any>>(
  schema: T,
  defaultValues?: z.infer<T>
) {
  return useReactHookForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues,
  })
}