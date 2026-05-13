// ============================================================
// Command Palette
// ============================================================

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useUIStore } from "@/store/ui-store";
import {
  Users,
  Kanban,
  Plus,
  Moon,
  Sun,
  Search,
} from "lucide-react";
import { useTheme } from "next-themes";

export function CommandPalette() {
  const router = useRouter();
  const { isCommandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const runAction = useCallback(
    (action: () => void) => {
      setCommandPaletteOpen(false);
      // Small delay so the dialog closes before navigation
      setTimeout(action, 100);
    },
    [setCommandPaletteOpen]
  );

  if (!mounted) return null;

  return (
    <CommandDialog
      open={isCommandPaletteOpen}
      onOpenChange={setCommandPaletteOpen}
    >
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => runAction(() => router.push("/leads"))}>
            <Users className="mr-2 h-4 w-4" />
            Go to Leads
          </CommandItem>
          <CommandItem onSelect={() => runAction(() => router.push("/board"))}>
            <Kanban className="mr-2 h-4 w-4" />
            Go to Board
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Actions">
          <CommandItem
            onSelect={() => runAction(() => router.push("/leads/new"))}
          >
            <Plus className="mr-2 h-4 w-4" />
            Create New Lead
          </CommandItem>
          <CommandItem
            onSelect={() =>
              runAction(() => router.push("/leads?search="))
            }
          >
            <Search className="mr-2 h-4 w-4" />
            Search Leads
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Settings">
          <CommandItem
            onSelect={() =>
              runAction(() =>
                setTheme(theme === "dark" ? "light" : "dark")
              )
            }
          >
            {theme === "dark" ? (
              <Sun className="mr-2 h-4 w-4" />
            ) : (
              <Moon className="mr-2 h-4 w-4" />
            )}
            Toggle {theme === "dark" ? "Light" : "Dark"} Mode
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
