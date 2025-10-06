This folder holds dashboard components split by role.

Structure:

- dashboard/
  - dashboard.component.html   (shared template)
  - dashboard.component.css    (shared styles)
  - dashboard.component.ts     (re-exports VolunteerDashboardComponent for backwards compatibility)
  - volunteer/
    - dashboard.component.ts   (VolunteerDashboardComponent — current default)
  - ngo/
    - dashboard.component.ts   (NgoDashboardComponent — placeholder)

Notes:
- The existing imports (e.g. `import { DashboardComponent } from './components/dashboard/dashboard.component'`) continue to work because the top-level `dashboard.component.ts` re-exports the volunteer component.
- When you add server-side role checks and an NGO dashboard implementation, update route selection to load the correct component based on user role (or create separate `/dashboard/volunteer` and `/dashboard/ngo` routes).

If you run into type errors locally after moving files, run:

1. npm install
2. npm run build

This workspace editor doesn't have node modules installed, so builds inside the editor may fail.
