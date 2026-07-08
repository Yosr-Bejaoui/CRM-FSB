# Notification Service

Notification and alert management microservice for the CRM Education system.

## Overview

The Notification Service manages alerts, notifications, and communication within the CRM system. It handles creation, distribution, and tracking of various types of notifications including academic alerts, system messages, and user notifications.

## Features

- Alert creation and management
- Multi-channel notification support
- Alert priority and categorization
- Notification tracking and status
- Mock data mode for development

## Tech Stack

- **Node.js** with Express
- **Prisma ORM** (currently MongoDB, will migrate to PostgreSQL)
- **CORS** for cross-origin requests

## Installation

```bash
cd apps/notification-service
npm install
```

## Environment Variables

Create a `.env` file in the service directory:

```env
PORT=3004
DATABASE_URL="mongodb://localhost:27017/crm-education"
USE_MOCK_DATA=true  # Set to false for real database
```

## Database Setup

### PostgreSQL (Recommended for Production)

1. Update `DATABASE_URL` in `.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/crm_education"
```

2. Update Prisma schema provider in `prisma/schema.prisma`:
```prisma
provider = "postgresql"
```

3. Generate Prisma client:
```bash
npx prisma generate
```

4. Run migrations:
```bash
npx prisma migrate dev --name init
```

### MongoDB (Current)

```bash
npx prisma generate
npx prisma migrate dev
```

### Mock Data Mode

For development without a database:
```env
USE_MOCK_DATA=true
```

## Running the Service

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

## API Endpoints

### Alerts

#### GET `/alerts`
Get all alerts.

**Query Parameters:**
- `userId`: Filter by user ID
- `type`: Filter by alert type
- `priority`: Filter by priority level
- `read`: Filter by read status (true/false)

**Response:**
```json
[
  {
    "id": "1",
    "userId": "3",
    "type": "academic",
    "priority": "high",
    "title": "Low grade alert",
    "message": "Your grade in Mathematics has dropped below 10",
    "read": false,
    "createdAt": "2024-01-15T10:00:00Z"
  }
]
```

#### GET `/alerts/:id`
Get a specific alert by ID.

**Response:**
```json
{
  "id": "1",
  "userId": "3",
  "type": "academic",
  "priority": "high",
  "title": "Low grade alert",
  "message": "Your grade in Mathematics has dropped below 10",
  "read": false,
  "createdAt": "2024-01-15T10:00:00Z"
}
```

#### POST `/alerts`
Create a new alert.

**Request Body:**
```json
{
  "userId": "3",
  "type": "academic",
  "priority": "high",
  "title": "Attendance warning",
  "message": "You have missed 3 consecutive classes"
}
```

**Response:**
```json
{
  "id": "2",
  "userId": "3",
  "type": "academic",
  "priority": "high",
  "title": "Attendance warning",
  "message": "You have missed 3 consecutive classes",
  "read": false,
  "createdAt": "2024-01-20T14:30:00Z"
}
```

#### PUT `/alerts/:id`
Update an alert.

**Request Body:**
```json
{
  "read": true
}
```

**Response:**
```json
{
  "id": "1",
  "userId": "3",
  "type": "academic",
  "priority": "high",
  "title": "Low grade alert",
  "message": "Your grade in Mathematics has dropped below 10",
  "read": true,
  "createdAt": "2024-01-15T10:00:00Z"
}
```

#### DELETE `/alerts/:id`
Delete an alert.

**Response:**
```json
{
  "message": "Alert deleted successfully"
}
```

#### GET `/alerts/user/:userId`
Get all alerts for a specific user.

**Response:**
```json
[
  {
    "id": "1",
    "userId": "3",
    "type": "academic",
    "priority": "high",
    "title": "Low grade alert",
    "message": "Your grade in Mathematics has dropped below 10",
    "read": false,
    "createdAt": "2024-01-15T10:00:00Z"
  },
  {
    "id": "2",
    "userId": "3",
    "type": "attendance",
    "priority": "medium",
    "title": "Attendance warning",
    "message": "You have missed 3 consecutive classes",
    "read": false,
    "createdAt": "2024-01-20T14:30:00Z"
  }
]
```

#### PUT `/alerts/:id/read`
Mark an alert as read.

**Response:**
```json
{
  "id": "1",
  "userId": "3",
  "type": "academic",
  "priority": "high",
  "title": "Low grade alert",
  "message": "Your grade in Mathematics has dropped below 10",
  "read": true,
  "createdAt": "2024-01-15T10:00:00Z"
}
```

## Data Model

### Alert
- `id`: Unique identifier
- `userId`: Reference to user receiving the alert
- `type`: Alert type (academic, attendance, system, general)
- `priority`: Priority level (low, medium, high, urgent)
- `title`: Alert title
- `message`: Detailed alert message
- `read`: Read status
- `createdAt`: Timestamp when alert was created
- `metadata`: Additional flexible data (JSON)

## Alert Types

- **academic**: Grade-related alerts, performance warnings
- **attendance**: Attendance-related alerts, absence warnings
- **system**: System notifications, maintenance alerts
- **general**: General announcements, information

## Priority Levels

- **low**: Informational alerts
- **medium**: Requires attention
- **high**: Important, should be addressed soon
- **urgent**: Critical, immediate attention required

## Mock Data

When using `USE_MOCK_DATA=true`, the service includes pre-populated alert data for testing.

## Integration

The Notification Service integrates with:
- **User Service**: For user information and notification preferences
- **Academic Service**: For academic performance alerts
- **Risk Agent Service**: For risk-based alerts
- **Alert Agent Service**: For automated alert generation

## Deployment Considerations

### Performance
- Implement database indexing on userId and type fields
- Consider caching for frequently accessed alerts
- Implement pagination for large alert lists
- Archive old alerts periodically

### Scalability
- Consider message queue for high-volume notifications
- Implement rate limiting for alert creation
- Support batch notification operations
- Consider real-time notification delivery (WebSocket)

### Git Best Practices
- Never commit `.env` files
- Add `.env` to `.gitignore`
- Use `.env.example` as a template
- Keep production secrets in CI/CD environment variables

### PostgreSQL Migration Checklist
- [ ] Update `DATABASE_URL` to PostgreSQL connection string
- [ ] Change Prisma provider to `postgresql`
- [ ] Run `npx prisma generate`
- [ ] Run `npx prisma migrate dev`
- [ ] Test all CRUD operations
- [ ] Verify data relationships and foreign keys
- [ ] Update queries for PostgreSQL syntax
- [ ] Implement proper indexes for performance
- [ ] Remove MongoDB dependencies if no longer needed

## Troubleshooting

### Database Connection Issues
- Verify database is running
- Check connection string format
- Ensure Prisma client is generated
- Run migrations if schema changed

### Alert Delivery Issues
- Check user preferences for notification types
- Verify alert priority and type settings
- Ensure user IDs are valid
- Check rate limiting configuration

## Testing

Test the service with curl:

```bash
# Get all alerts
curl http://localhost:3004/alerts

# Get alerts for a specific user
curl http://localhost:3004/alerts/user/3

# Create a new alert
curl -X POST http://localhost:3004/alerts \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "3",
    "type": "academic",
    "priority": "high",
    "title": "Performance alert",
    "message": "Your average grade has dropped below 10"
  }'

# Mark alert as read
curl -X PUT http://localhost:3004/alerts/1/read

# Update an alert
curl -X PUT http://localhost:3004/alerts/1 \
  -H "Content-Type: application/json" \
  -d '{
    "read": true
  }'

# Delete an alert
curl -X DELETE http://localhost:3004/alerts/1
```

## Future Enhancements

- Real-time notification delivery via WebSocket
- Email notification integration
- SMS notification support
- Push notification support
- Notification scheduling
- Notification templates
- User notification preferences
- Batch notification operations
- Notification analytics and reporting

## License

ISC
