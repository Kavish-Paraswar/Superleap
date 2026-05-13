// ============================================================
// Lead Detail Card
// ============================================================

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { LeadStatusSelect } from "./lead-status-select";
import { LeadStatusBadge } from "./lead-status-badge";
import { SOURCE_LABELS } from "@/lib/constants";
import { useDeleteLead, useUpdateLeadStatus } from "@/hooks/use-lead-mutations";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Mail,
  Phone,
  Globe,
  Calendar,
  Clock,
} from "lucide-react";
import type { Lead, LeadStatus } from "@/types/lead";

interface LeadDetailCardProps {
  lead: Lead;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function LeadDetailCard({ lead }: LeadDetailCardProps) {
  const router = useRouter();
  const deleteMut = useDeleteLead();
  const updateStatusMut = useUpdateLeadStatus();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = () => {
    deleteMut.mutate(lead.id, {
      onSuccess: () => {
        setShowDeleteConfirm(false);
        router.push("/leads");
      },
    });
  };

  const handleStatusChange = (status: LeadStatus) => {
    updateStatusMut.mutate({ id: lead.id, status });
  };

  return (
    <div className="mx-auto max-w-3xl p-6">
      {/* Back + Actions */}
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2"
          onClick={() => router.push("/leads")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Leads
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/leads/${lead.id}/edit`)}
          >
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={() => setShowDeleteConfirm(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {lead.name}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{lead.email}</p>
            </div>
            <LeadStatusSelect
              currentStatus={lead.status}
              onStatusChange={handleStatusChange}
              disabled={updateStatusMut.isPending}
            />
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="pt-6">
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Email */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-muted p-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Email
                </p>
                <a
                  href={`mailto:${lead.email}`}
                  className="text-sm font-medium text-foreground hover:text-primary transition-colors"
                >
                  {lead.email}
                </a>
              </div>
            </div>

            {/* Phone */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-muted p-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Phone
                </p>
                <p className="text-sm font-medium text-foreground">
                  {lead.phone || "—"}
                </p>
              </div>
            </div>

            {/* Source */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-muted p-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Source
                </p>
                <p className="text-sm font-medium text-foreground">
                  {SOURCE_LABELS[lead.source]}
                </p>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-muted p-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Status
                </p>
                <div className="mt-0.5">
                  <LeadStatusBadge status={lead.status} />
                </div>
              </div>
            </div>

            {/* Created At */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-muted p-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Created
                </p>
                <p className="text-sm font-medium text-foreground">
                  {formatDate(lead.created_at)}
                </p>
              </div>
            </div>

            {/* Updated At */}
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-muted p-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Last Updated
                </p>
                <p className="text-sm font-medium text-foreground">
                  {formatDate(lead.updated_at)}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        title="Delete Lead"
        description={`Are you sure you want to delete "${lead.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        loading={deleteMut.isPending}
        variant="destructive"
      />
    </div>
  );
}
