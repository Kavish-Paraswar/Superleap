// ============================================================
// Reusable Lead Form
// ============================================================
// Used for both Create and Edit with React Hook Form + Zod.
// ============================================================

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft } from "lucide-react";
import { leadFormSchema, type LeadFormValues } from "@/schemas/lead-schema";
import { LeadSource, type Lead } from "@/types/lead";
import { SOURCE_LABELS } from "@/lib/constants";
import { useCreateLead, useUpdateLead } from "@/hooks/use-lead-mutations";
import { cn } from "@/lib/utils";

interface LeadFormProps {
  lead?: Lead;
  mode: "create" | "edit";
}

export function LeadForm({ lead, mode }: LeadFormProps) {
  const router = useRouter();
  const createMutation = useCreateLead();
  const updateMutation = useUpdateLead();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      name: lead?.name ?? "",
      email: lead?.email ?? "",
      phone: lead?.phone ?? "",
      source: lead?.source ?? undefined,
    },
    mode: "onChange",
  });

  const currentSource = watch("source");

  const onSubmit = async (values: LeadFormValues) => {
    try {
      if (mode === "create") {
        await createMutation.mutateAsync({
          name: values.name,
          email: values.email,
          phone: values.phone ?? "",
          source: values.source,
        });
        router.push("/leads");
      } else if (lead) {
        await updateMutation.mutateAsync({
          id: lead.id,
          data: {
            name: values.name,
            email: values.email,
            phone: values.phone ?? "",
            source: values.source,
          },
        });
        router.push(`/leads/${lead.id}`);
      }
    } catch {
      // Error already handled by mutation hook toast
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-6">
      <Button
        variant="ghost"
        size="sm"
        className="mb-4 -ml-2"
        onClick={() => router.back()}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            {mode === "create" ? "Create New Lead" : "Edit Lead"}
          </CardTitle>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-5">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                placeholder="Enter full name"
                {...register("name")}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
                className={cn(errors.name && "border-destructive")}
              />
              {errors.name && (
                <p id="name-error" className="text-xs text-destructive" role="alert">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="name@company.com"
                {...register("email")}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={cn(errors.email && "border-destructive")}
              />
              {errors.email && (
                <p id="email-error" className="text-xs text-destructive" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 555-123-4567"
                {...register("phone")}
                aria-describedby={errors.phone ? "phone-error" : undefined}
                className={cn(errors.phone && "border-destructive")}
              />
              {errors.phone && (
                <p id="phone-error" className="text-xs text-destructive" role="alert">
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* Source */}
            <div className="space-y-2">
              <Label htmlFor="source">
                Source <span className="text-destructive">*</span>
              </Label>
              <Select
                value={currentSource}
                onValueChange={(val) =>
                  setValue("source", val as LeadSource, { shouldValidate: true })
                }
              >
                <SelectTrigger
                  id="source"
                  className={cn(errors.source && "border-destructive")}
                  aria-invalid={!!errors.source}
                >
                  <SelectValue placeholder="Select lead source" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SOURCE_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.source && (
                <p className="text-xs text-destructive" role="alert">
                  {errors.source.message}
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3 border-t pt-5">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!isValid || isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {mode === "create" ? "Create Lead" : "Save Changes"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
