# Demo Credentials

When the backend database is seeded via `npm run seed`, the following users are automatically provisioned. 

Use these credentials to test the platform and explore the Role-Based Access Control (RBAC) restrictions.

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@skybirsk.com` | `password123` | Full Access. Can create and delete users. |
| **Manager** | `manager@skybirsk.com` | `password123` | Can create/edit most records, but cannot access user management. |
| **Editor** | `editor@skybirsk.com` | `password123` | Can create/edit orders and products, but cannot delete records. |
| **Viewer** | `viewer@skybirsk.com` | `password123` | Read-only access to dashboards and tables. |

*Note: All passwords are encrypted with bcrypt prior to database storage.*
