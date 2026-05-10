# API Reference

Complete documentation for all endpoints in the Centralized Licensing System.

## Base URL

```
http://your-backend.com/api/v1
```

## Response Format

All responses follow this format:

**Success (2xx):**
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* actual data */ },
  "timestamp": "2024-05-10T12:00:00.000Z"
}
```

**Error (4xx, 5xx):**
```json
{
  "statusCode": 400,
  "message": "Error description",
  "details": "Additional error details",
  "timestamp": "2024-05-10T12:00:00.000Z"
}
```

## Authentication

Admin endpoints require API key authentication:

**Option 1 - Header:**
```
x-api-key: your-api-key-here
```

**Option 2 - Bearer Token:**
```
Authorization: Bearer your-api-key-here
```

---

## Public Endpoints

### POST /verify

Verify a license for client application.

**Rate Limit:** 100 requests per 15 minutes per IP

**CORS:** Allowed from all origins

**Request Body:**
```json
{
  "domainName": "example.com",
  "licenseKey": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response - Active License:**
```json
{
  "status": "active",
  "message": "License is active and valid"
}
```

**Response - Suspended License:**
```json
{
  "status": "suspended",
  "message": "License is suspended"
}
```

**Response - Invalid License:**
```json
{
  "status": "invalid",
  "message": "License not found"
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/v1/verify \
  -H "Content-Type: application/json" \
  -d '{
    "domainName": "example.com",
    "licenseKey": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

---

## Admin Endpoints

All admin endpoints require authentication with `x-api-key` header.

**Rate Limit:** 50 requests per 15 minutes per IP

**CORS:** Restricted to configured origins (localhost, admin dashboard URL)

### GET /admin/licenses

List all licenses with optional filtering and pagination.

**Query Parameters:**
- `status` (optional): "Active" or "Suspended"
- `platform` (optional): "MERN", "WordPress", or "PHP"
- `invoiceStatus` (optional): "Paid" or "Unpaid"
- `page` (optional, default: 1): Page number for pagination
- `limit` (optional, default: 10, max: 100): Results per page

**Response:**
```json
{
  "success": true,
  "message": "Licenses retrieved successfully",
  "data": {
    "licenses": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "clientName": "Acme Corp",
        "domainName": "acme.com",
        "licenseKey": "550e8400-e29b-41d4-a716-446655440000",
        "platform": "MERN",
        "status": "Active",
        "invoiceStatus": "Paid",
        "createdDate": "2024-05-10T10:00:00.000Z",
        "expiryDate": "2025-12-31T23:59:59.000Z",
        "lastChecked": "2024-05-10T12:00:00.000Z",
        "notes": ""
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 42,
      "pages": 5
    }
  },
  "timestamp": "2024-05-10T12:00:00.000Z"
}
```

**Example:**
```bash
curl -X GET 'http://localhost:5000/api/v1/admin/licenses?status=Active&platform=MERN&page=1&limit=10' \
  -H "x-api-key: your-api-key"
```

### GET /admin/licenses/:id

Get details for a specific license.

**Parameters:**
- `id` (path): License MongoDB ID

**Response:**
```json
{
  "success": true,
  "message": "License retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "clientName": "Acme Corp",
    "domainName": "acme.com",
    "licenseKey": "550e8400-e29b-41d4-a716-446655440000",
    "platform": "MERN",
    "status": "Active",
    "invoiceStatus": "Paid",
    "createdDate": "2024-05-10T10:00:00.000Z",
    "expiryDate": "2025-12-31T23:59:59.000Z",
    "lastChecked": "2024-05-10T12:00:00.000Z",
    "lastCheckedIp": "192.168.1.1",
    "notes": "Premium plan",
    "isDeleted": false
  },
  "timestamp": "2024-05-10T12:00:00.000Z"
}
```

### POST /admin/licenses

Create a new license.

**Required Fields:**
- `clientName` (string): Name of the client
- `domainName` (string): Domain where license is deployed
- `platform` (string): "MERN", "WordPress", or "PHP"

**Optional Fields:**
- `expiryDate` (ISO date string): When license expires (e.g., "2025-12-31T23:59:59Z")
- `invoiceStatus` (string): "Paid" or "Unpaid" (default: "Paid")
- `notes` (string): Internal notes about the license

**Request:**
```json
{
  "clientName": "Acme Corp",
  "domainName": "acme.com",
  "platform": "MERN",
  "expiryDate": "2025-12-31T23:59:59Z",
  "invoiceStatus": "Paid",
  "notes": "Enterprise plan"
}
```

**Response:**
```json
{
  "success": true,
  "message": "License created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "clientName": "Acme Corp",
    "domainName": "acme.com",
    "licenseKey": "550e8400-e29b-41d4-a716-446655440000",
    "platform": "MERN",
    "status": "Active",
    "invoiceStatus": "Paid",
    "createdDate": "2024-05-10T12:00:00.000Z",
    "expiryDate": "2025-12-31T23:59:59.000Z",
    "notes": "Enterprise plan"
  },
  "timestamp": "2024-05-10T12:00:00.000Z"
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/v1/admin/licenses \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{
    "clientName": "Acme Corp",
    "domainName": "acme.com",
    "platform": "MERN"
  }'
```

### PATCH /admin/licenses/:id

Update a license (partial update).

**Fields (all optional):**
- `clientName` (string)
- `invoiceStatus` (string): "Paid" or "Unpaid"
- `expiryDate` (ISO date string or null to remove)
- `notes` (string)

**Request:**
```json
{
  "invoiceStatus": "Unpaid",
  "notes": "Payment pending"
}
```

**Response:** Updated license object

**Example:**
```bash
curl -X PATCH http://localhost:5000/api/v1/admin/licenses/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"invoiceStatus": "Unpaid"}'
```

### PATCH /admin/licenses/:id/suspend

Suspend a license.

**Optional Body:**
```json
{
  "reason": "Invoice unpaid - suspension notice sent"
}
```

**Response:** Updated license object with status "Suspended"

**Example:**
```bash
curl -X PATCH http://localhost:5000/api/v1/admin/licenses/507f1f77bcf86cd799439011/suspend \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"reason": "Invoice unpaid"}'
```

### PATCH /admin/licenses/:id/resume

Resume a license (only if invoice is paid and not expired).

**Optional Body:**
```json
{
  "reason": "Payment received"
}
```

**Response:** Updated license object with status "Active"

**Example:**
```bash
curl -X PATCH http://localhost:5000/api/v1/admin/licenses/507f1f77bcf86cd799439011/resume \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"reason": "Payment received"}'
```

### PATCH /admin/licenses/:id/extend

Extend the expiry date of a license.

**Required Body:**
```json
{
  "newExpiryDate": "2026-12-31T23:59:59Z"
}
```

**Response:** Updated license object

**Example:**
```bash
curl -X PATCH http://localhost:5000/api/v1/admin/licenses/507f1f77bcf86cd799439011/extend \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"newExpiryDate": "2026-12-31T23:59:59Z"}'
```

### DELETE /admin/licenses/:id

Soft delete a license (marks as deleted, doesn't remove from database).

**Response:**
```json
{
  "success": true,
  "message": "License deleted successfully",
  "data": null,
  "timestamp": "2024-05-10T12:00:00.000Z"
}
```

**Example:**
```bash
curl -X DELETE http://localhost:5000/api/v1/admin/licenses/507f1f77bcf86cd799439011 \
  -H "x-api-key: your-api-key"
```

### GET /admin/stats

Get dashboard statistics.

**Response:**
```json
{
  "success": true,
  "message": "Statistics retrieved successfully",
  "data": {
    "totalLicenses": 50,
    "activeLicenses": 42,
    "suspendedLicenses": 5,
    "expiredLicenses": 3,
    "expiringLicenses": 7,
    "byPlatform": {
      "MERN": 20,
      "WordPress": 18,
      "PHP": 12
    }
  },
  "timestamp": "2024-05-10T12:00:00.000Z"
}
```

### POST /admin/trigger-expiry-check

Manually trigger the license expiry check (useful for testing).

**Response:**
```json
{
  "success": true,
  "message": "Expiry check triggered successfully",
  "data": {
    "message": "Expiry check completed",
    "suspendedCount": 2,
    "licenses": [
      {
        "id": "507f1f77bcf86cd799439011",
        "clientName": "Old Client",
        "domain": "oldclient.com",
        "expiryDate": "2024-05-09T23:59:59.000Z"
      }
    ]
  },
  "timestamp": "2024-05-10T12:00:00.000Z"
}
```

---

## Error Codes

| Code | Message | Solution |
|------|---------|----------|
| 400 | Bad Request | Check required fields and format |
| 401 | API Key is required | Add x-api-key header |
| 403 | Invalid API Key | Verify API key is correct |
| 404 | Not Found | License or endpoint doesn't exist |
| 409 | Duplicate Entry | Domain/key already exists |
| 429 | Too Many Requests | Rate limit exceeded, retry after Retry-After header |
| 500 | Internal Server Error | Check server logs |
| 503 | Service Unavailable | Server is down or under maintenance |

---

## Rate Limiting

Rate limits are enforced per IP address:

- **Verify endpoint**: 100 requests per 15 minutes
- **Admin endpoints**: 50 requests per 15 minutes

When rate limit is exceeded, response includes:
- Status: 429 Too Many Requests
- Header: `Retry-After: <seconds>`
- Response body: Error message with retry time

---

## Pagination

List endpoints support pagination:

**Query Parameters:**
- `page` (default: 1): Page number starting from 1
- `limit` (default: 10, max: 100): Results per page

**Response includes:**
```json
{
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "pages": 5
  }
}
```

---

## Examples

### Create and Verify a License

1. **Create license via admin API:**
```bash
curl -X POST http://localhost:5000/api/v1/admin/licenses \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{
    "clientName": "My Client",
    "domainName": "myclient.com",
    "platform": "MERN"
  }'
```

Response includes `licenseKey`: `550e8400-e29b-41d4-a716-446655440000`

2. **Verify license from client app:**
```bash
curl -X POST http://localhost:5000/api/v1/verify \
  -H "Content-Type: application/json" \
  -d '{
    "domainName": "myclient.com",
    "licenseKey": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

Response: `{"status": "active", "message": "License is active and valid"}`

### Suspend and Resume

1. **Suspend:**
```bash
curl -X PATCH http://localhost:5000/api/v1/admin/licenses/507f1f77bcf86cd799439011/suspend \
  -H "x-api-key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{"reason": "Unpaid invoice"}'
```

2. **Verify returns suspended:**
```bash
curl -X POST http://localhost:5000/api/v1/verify \
  -H "Content-Type: application/json" \
  -d '{...}'
```

Response: `{"status": "suspended"}`

3. **Resume when paid:**
```bash
curl -X PATCH http://localhost:5000/api/v1/admin/licenses/507f1f77bcf86cd799439011/resume \
  -H "x-api-key: your-api-key"
```

---

## Testing with Postman

1. Import this collection template:

```json
{
  "info": {
    "name": "Licensing API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Verify License",
      "request": {
        "method": "POST",
        "url": "{{base_url}}/api/v1/verify",
        "body": {
          "mode": "raw",
          "raw": "{\"domainName\": \"example.com\", \"licenseKey\": \"\"}"
        }
      }
    }
  ]
}
```

2. Set environment variables:
   - `base_url`: http://localhost:5000
   - `api_key`: your-api-key

---

**Last Updated**: May 2026  
**API Version**: 1.0.0
