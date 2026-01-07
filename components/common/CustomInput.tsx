import { authFormSchema } from "@/lib/utils";
import { FormControl, FormField, FormLabel, FormMessage, FormItem } from "../ui/form";
import { Input } from "../ui/input";
import { Control, FieldPath } from 'react-hook-form';
import { z } from "zod";

const formSchema = authFormSchema('sign-up');

interface PropTypes {
    control: Control<any>,
    name: FieldPath<any>,
    label: string,
    placeholder: string,
    type?: string
}

export default function CustomInput({ control, name, label, placeholder, type = 'text' }: PropTypes) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem className="form-item">
                    <FormLabel className="form-label">
                        {label}
                    </FormLabel>
                    <div className="flex w-full flex-col">
                        <FormControl>
                            <Input
                                placeholder={placeholder}
                                className="input-class"
                                type={type}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage className="form-message mt-2" />
                    </div>
                </FormItem>
            )}
        />
    )
}
