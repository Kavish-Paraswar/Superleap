// ============================================================
// Lead Mutation Hooks
// ============================================================
// All mutations with optimistic updates, cache invalidation,
// rollback on failure, and toast notifications.
// ============================================================

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { leadKeys } from "@/lib/query-client";
import {
  createLead,
  updateLead,
  deleteLead,
  updateLeadStatus,
  deleteLeads,
  updateLeadsStatus,
  restoreLead,
} from "@/services/lead-service";
import type {
  Lead,
  CreateLeadInput,
  UpdateLeadInput,
  LeadStatus,
} from "@/types/lead";

// ---- Create ----

export function useCreateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateLeadInput) => createLead(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leadKeys.lists() });
      toast.success("Lead created successfully");
    },
    onError: (error: Error) => {
      toast.error(`Failed to create lead: ${error.message}`);
    },
  });
}

// ---- Update ----

export function useUpdateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLeadInput }) =>
      updateLead(id, data),
    onMutate: async ({ id, data }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: leadKeys.detail(id) });
      await queryClient.cancelQueries({ queryKey: leadKeys.lists() });

      // Snapshot previous value
      const previousLead = queryClient.getQueryData<Lead>(
        leadKeys.detail(id)
      );

      // Optimistically update the detail cache
      if (previousLead) {
        queryClient.setQueryData<Lead>(leadKeys.detail(id), {
          ...previousLead,
          ...data,
          updated_at: new Date().toISOString(),
        });
      }

      return { previousLead };
    },
    onError: (error: Error, { id }, context) => {
      // Rollback
      if (context?.previousLead) {
        queryClient.setQueryData(leadKeys.detail(id), context.previousLead);
      }
      toast.error(`Failed to update lead: ${error.message}`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: leadKeys.all });
    },
    onSuccess: () => {
      toast.success("Lead updated successfully");
    },
  });
}

// ---- Delete ----

export function useDeleteLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteLead(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: leadKeys.lists() });

      // Snapshot all list caches
      const previousLists = queryClient.getQueriesData<Lead[]>({
        queryKey: leadKeys.lists(),
      });

      // Snapshot the lead for undo
      const deletedLead = queryClient
        .getQueriesData<Lead[]>({ queryKey: leadKeys.lists() })
        .flatMap(([, data]) => data ?? [])
        .find((l) => l.id === id);

      // Optimistically remove from all list caches
      queryClient.setQueriesData<Lead[]>(
        { queryKey: leadKeys.lists() },
        (old) => old?.filter((l) => l.id !== id)
      );

      return { previousLists, deletedLead };
    },
    onError: (error: Error, _id, context) => {
      // Rollback all lists
      if (context?.previousLists) {
        for (const [queryKey, data] of context.previousLists) {
          queryClient.setQueryData(queryKey, data);
        }
      }
      toast.error(`Failed to delete lead: ${error.message}`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: leadKeys.all });
    },
    onSuccess: (_data, _id, context) => {
      const deleted = context?.deletedLead;
      if (deleted) {
        toast.success("Lead deleted", {
          action: {
            label: "Undo",
            onClick: async () => {
              try {
                await restoreLead(deleted);
                queryClient.invalidateQueries({ queryKey: leadKeys.all });
                toast.success("Lead restored");
              } catch {
                toast.error("Failed to restore lead");
              }
            },
          },
        });
      } else {
        toast.success("Lead deleted");
      }
    },
  });
}

// ---- Status Update ----

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: LeadStatus }) =>
      updateLeadStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: leadKeys.lists() });

      const previousLists = queryClient.getQueriesData<Lead[]>({
        queryKey: leadKeys.lists(),
      });

      // Optimistic update
      queryClient.setQueriesData<Lead[]>(
        { queryKey: leadKeys.lists() },
        (old) =>
          old?.map((l) =>
            l.id === id
              ? { ...l, status, updated_at: new Date().toISOString() }
              : l
          )
      );

      const previousDetail = queryClient.getQueryData<Lead>(
        leadKeys.detail(id)
      );
      if (previousDetail) {
        queryClient.setQueryData<Lead>(leadKeys.detail(id), {
          ...previousDetail,
          status,
          updated_at: new Date().toISOString(),
        });
      }

      return { previousLists, previousDetail };
    },
    onError: (error: Error, { id }, context) => {
      if (context?.previousLists) {
        for (const [queryKey, data] of context.previousLists) {
          queryClient.setQueryData(queryKey, data);
        }
      }
      if (context?.previousDetail) {
        queryClient.setQueryData(leadKeys.detail(id), context.previousDetail);
      }
      toast.error(`Status update failed: ${error.message}`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: leadKeys.all });
    },
    onSuccess: (lead) => {
      toast.success(`Status changed to ${lead.status}`);
    },
  });
}

// ---- Bulk Delete ----

export function useBulkDeleteLeads() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids: string[]) => deleteLeads(ids),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: leadKeys.lists() });

      const previousLists = queryClient.getQueriesData<Lead[]>({
        queryKey: leadKeys.lists(),
      });

      const idsSet = new Set(ids);
      queryClient.setQueriesData<Lead[]>(
        { queryKey: leadKeys.lists() },
        (old) => old?.filter((l) => !idsSet.has(l.id))
      );

      return { previousLists };
    },
    onError: (_error, _ids, context) => {
      if (context?.previousLists) {
        for (const [queryKey, data] of context.previousLists) {
          queryClient.setQueryData(queryKey, data);
        }
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: leadKeys.all });
    },
    onSuccess: (result) => {
      if (result.failed > 0) {
        toast.warning(
          `Deleted ${result.success} leads. ${result.failed} failed.`
        );
      } else {
        toast.success(`Deleted ${result.success} leads`);
      }
    },
  });
}

// ---- Bulk Status Update ----

export function useBulkUpdateStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: LeadStatus }) =>
      updateLeadsStatus(ids, status),
    onMutate: async ({ ids, status }) => {
      await queryClient.cancelQueries({ queryKey: leadKeys.lists() });

      const previousLists = queryClient.getQueriesData<Lead[]>({
        queryKey: leadKeys.lists(),
      });

      const idsSet = new Set(ids);
      queryClient.setQueriesData<Lead[]>(
        { queryKey: leadKeys.lists() },
        (old) =>
          old?.map((l) =>
            idsSet.has(l.id)
              ? { ...l, status, updated_at: new Date().toISOString() }
              : l
          )
      );

      return { previousLists };
    },
    onError: (_error, _vars, context) => {
      if (context?.previousLists) {
        for (const [queryKey, data] of context.previousLists) {
          queryClient.setQueryData(queryKey, data);
        }
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: leadKeys.all });
    },
    onSuccess: (result) => {
      if (result.failed > 0) {
        toast.warning(
          `Updated ${result.success} leads. ${result.failed} failed.`
        );
      } else {
        toast.success(`Updated ${result.success} leads`);
      }
    },
  });
}
