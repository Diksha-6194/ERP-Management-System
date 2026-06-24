# Skybirsk ERP - API Documentation

Base URL: `/api/v1`

## Authentication

All protected routes require a Bearer token in the `Authorization` header.

```http
Authorization: Bearer <your_jwt_token>
```

### `POST /auth/login`
Authenticates a user and returns a token.
- **Body**: `{ "email": "admin@skybirsk.com", "password": "password123" }`
- **Response**: `{ "status": "success", "token": "...", "user": { ... } }`

---

## Standard CRUD Endpoints

All modules follow a standard RESTful architecture. 

**Available Modules:**
- `/products`
- `/customers`
- `/suppliers`
- `/sales-orders`
- `/purchase-orders`
- `/grn`
- `/invoices`
- `/users`

### `GET /{module}`
Retrieves a paginated list of records.
- **Query Params**:
  - `page`: Page number (default 1)
  - `limit`: Results per page (default 10)
  - `search`: Searches across predefined text fields.
  - `sort`: Field to sort by (prefix with `-` for descending).

### `GET /{module}/:id`
Retrieves a single record by its MongoDB ObjectId.

### `POST /{module}`
Creates a new record. Automatically logs the action to the Activity Timeline.

### `PUT /{module}/:id`
Updates an existing record.

### `DELETE /{module}/:id`
Deletes a record.

---

## Analytics Endpoints

### `GET /analytics/dashboard`
Aggregates and returns core KPI metrics.
- **Response**:
```json
{
  "status": "success",
  "data": {
    "totalRevenue": 125000,
    "totalOrders": 34,
    "inventoryValue": 55000,
    "totalCustomers": 12,
    "totalSuppliers": 5,
    "monthlyRevenue": [ { "name": "Jan", "revenue": 4000 }, ... ]
  }
}
```

### `GET /analytics/insights`
Runs business rules to determine if there are low stock warnings or overdue invoices. Returns an array of actionable insights for the Notification Center.

### `GET /analytics/activities`
Retrieves a chronological timeline of the most recent system modifications.
