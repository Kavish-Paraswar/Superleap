# SuperLeap CRM

![SuperLeap CRM Dashboard](./public/screenshot.png)

A production-grade frontend application for a Mini Lead CRM system built with Next.js App Router, demonstrating modern architecture, robust state management, and polished UX.

## 🚀 Setup & Running Locally

This project uses an in-memory mock API service layer, so no backend setup is required.

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Open the app**:
   Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🏗️ Architecture

The application follows a clean, modular frontend architecture designed for scalability:

- `app/`: Next.js App Router definitions and server components.
- `components/`:
  - `ui/`: shadcn/ui generic primitive components.
  - `shared/`: Reusable, domain-agnostic composite components (e.g., `ConfirmDialog`, `DataTable`).
  - `leads/` & `board/`: Feature-specific components.
- `hooks/`: Custom React hooks, including TanStack Query wrappers (`useLeads`, `useLeadMutations`) and utility hooks.
- `services/`: The mock API service layer. This is the only place data is fetched/mutated. Swapping to a real backend only requires updating this folder.
- `store/`: Global UI state management using Zustand.
- `schemas/`: Zod validation schemas for forms and API responses.
- `lib/`: Centralized utilities, including the `transitions.ts` state machine for lead status logic.
- `types/`: TypeScript interfaces and enums.

---

## 🛠️ Tech Stack & Reasoning

| Technology | Why we chose it |
|---|---|
| **Next.js 15 (App Router)** | Provides a robust foundation with server components, file-system routing, and built-in optimizations. |
| **TypeScript** | Ensures type safety, reduces runtime errors, and serves as living documentation. |
| **TailwindCSS & shadcn/ui** | Enables rapid, accessible UI development with a modern SaaS aesthetic and zero vendor lock-in. |
| **TanStack Query** | Handles server state, caching, background updates, and enables optimistic mutations seamlessly. |
| **Zustand** | Lightweight, boilerplate-free global UI state management for things like selection and sidebar state. |
| **React Hook Form + Zod** | Performant form handling with complex schema validation and intuitive error reporting. |
| **TanStack Table & Virtual** | Powers the high-performance, virtualized data grid capable of rendering 5000+ rows smoothly. |
| **DnD Kit** | Accessible, robust drag-and-drop primitives for the Kanban board. |

---

## 💾 State Management Strategy

We strictly separate state into three distinct domains to prevent prop drilling and unnecessary re-renders:

1. **Server State (TanStack Query)**: Manages all lead data, loading states, and API mutations. We utilize **optimistic updates** with rollback capabilities for immediate UI feedback.
2. **UI State (Zustand)**: Manages client-only ephemeral state like row selection sets, sidebar visibility, and command palette toggles.
3. **Form State (React Hook Form)**: Isolates form input states to prevent full-component re-renders on every keystroke.
4. **URL State (Next.js Navigation)**: Filters, search terms, and sort orders are synced to the URL `searchParams` to enable deep linking and shareable URLs.

---

## ⚡ Performance Strategy

The application is optimized to handle 5000+ leads without degradation:

- **Virtualization**: The list view uses `@tanstack/react-virtual` to only render the ~30 rows currently visible in the DOM.
- **Debouncing**: Search inputs are debounced by 300ms to prevent excessive API calls and re-renders.
- **Memoization**: Heavy computations, derived state, and column definitions are memoized using `useMemo` and `useCallback`.
- **Query Caching**: TanStack Query caches list and detail views, preventing redundant network requests.

---

## ♿ Accessibility Strategy

- **Semantic HTML**: Proper use of `<main>`, `<nav>`, `<table>`, and form labels.
- **Keyboard Navigation**: Full keyboard support for tables, dialogs, forms, and the command palette (`Cmd+K`).
- **Focus Management**: Dialogs trap focus, and drag-and-drop handles are keyboard accessible.
- **Screen Readers**: Appropriate ARIA labels, roles, and `aria-live` regions for dynamic updates.
- **Color Contrast**: All status colors and text meet WCAG contrast requirements in both light and dark modes.

---

## 🔮 Future Improvements

If we had more time, we would implement:

1. **Persistent Storage**: Sync the in-memory mock data to `localStorage` or IndexedDB so it survives page refreshes.
2. **Activity Timeline**: Add a history log to the Lead Detail page showing when statuses were changed.
3. **Advanced Filtering**: Add complex filter groups (e.g., "Status is NEW AND Source is WEBSITE").
4. **Export Functionality**: Allow exporting the virtualized table data to CSV.

---

## 🤖 AI Usage Disclosure

This project was developed with the assistance of AI coding tools (Claude / Google DeepMind). The AI was used for:
- Scaffolding the initial Next.js project and Tailwind configuration.
- Generating the deterministic mock data utility.
- Accelerating the implementation of boilerplate-heavy components (like TanStack Table columns).
- Refining styling to match the requested "modern SaaS" aesthetic.
All architectural decisions, component compositions, and state management strategies were explicitly guided and reviewed.
