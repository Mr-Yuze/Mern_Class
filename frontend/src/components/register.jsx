import z from "zod";

export const registerschema =z.object({
    name: z.string().min(3,"nam must contain 3 words"),
    email: z.string().email("enter vali mail")
    password: z.string().min(8,"password must have 8 letters")
    age: z.coerce.number().min(18,"must be 18+")
})