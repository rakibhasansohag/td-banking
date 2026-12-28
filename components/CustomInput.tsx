import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { Control } from "react-hook-form";
import type { z } from "zod";
import type { authFormSchema } from "@/lib/utils";
import { Button } from "./ui/button";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { Input } from "./ui/input";

type Values = z.infer<ReturnType<typeof authFormSchema>>;

type Props = {
  control: Control<Values>;
  name: keyof Values;
  label: string;
  autoComplete: string;
  placeholder?: string;
};

export default function CustomInput({ control, name, label, autoComplete, placeholder }: Props) {
  const [visible, setVisible] = useState(false);
  const password = name === "password";
  const type = password && !visible ? "password" : name === "email" ? "email" : "text";
  const Icon = visible ? EyeOff : Eye;

  return (
    <FormField control={control} name={name} render={({ field }) => (
      <FormItem className="min-w-0 space-y-1.5">
        <FormLabel className="block text-sm font-medium text-gray-800">{label}</FormLabel>
        <div className="relative">
          <FormControl>
            <Input
              {...field}
              type={type}
              required
              autoComplete={autoComplete}
              placeholder={placeholder}
              className={`h-12 rounded-lg border-gray-300 bg-white px-3 text-base text-gray-950 placeholder:text-gray-500 focus-visible:border-blue-600 focus-visible:ring-blue-100 aria-invalid:border-red-600 ${password ? "pr-12" : ""}`}
            />
          </FormControl>
          {password && (
            <Button type="button" variant="ghost" size="icon"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(!visible)}
              className="absolute inset-y-0 right-0 size-12 text-gray-500 hover:text-gray-900 focus-visible:ring-blue-600">
              <Icon size={19} aria-hidden />
            </Button>
          )}
        </div>
        {autoComplete === "new-password" && (
          <FormDescription className="text-sm text-gray-600">Use 8 to 128 characters.</FormDescription>
        )}
        <FormMessage className="text-sm text-red-700" />
      </FormItem>
    )} />
  );
}
