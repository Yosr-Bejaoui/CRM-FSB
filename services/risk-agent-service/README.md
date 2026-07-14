# Risk Agent Service

Automated risk detection and alert agent for the CRM Education system.

## Overview

The Risk Agent Service is a background service that automatically identifies at-risk students based on academic performance and attendance patterns. It runs scheduled checks, evaluates students against configurable thresholds, and sends automated alert emails to students flagged as at-risk.

## Features

- **Automated Risk Detection**: Rule-based evaluation of student performance
- **Scheduled Analysis**: Configurable cron jobs for periodic risk checks
- **Email Alerts**: Automated notification to at-risk students
- **AI-Powered Messages**: Uses Groq API for personalized email content
- **Configurable Thresholds**: Customizable risk criteria
- **Mock Data Mode**: Development mode without database dependency
- **Manual Triggers**: On-demand risk checks via API

## Tech Stack

- **Node.js** with Express
- **node-cron** for scheduled task execution
- **groq-sdk** for AI-powered email generation
- **nodemailer** for email delivery
- **CORS** for cross-origin requests

## Installation

```bash
cd apps/risk-agent-service
npm install
```

## Environment Variables

Create a `.env` file in the service directory:

```env
PORT=3006
USE_MOCK_DATA=true  # Set to false for real database
RISK_SCHEDULER_ENABLED=true  # Set to false to disable scheduled runs

# SMTP Configuration (for email alerts)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@fsb.tn

# Groq API Configuration (for AI email generation)
GROQ_API_KEY=your_groq_api_key_here
```

### SMTP Configuration

For Gmail:
1. Enable 2-factor authentication on your Google account
2. Generate an App Password: Google Account → Security → 2-Step Verification → App Passwords
3. Use the App Password as `SMTP_PASS`

## Risk Detection Logic

The service uses a deterministic, rule-based approach for risk detection (not AI-based):

### Default Thresholds

- **Average Grade Below**: 10/20
- **Unjustified Absences**: 5 or more

### Risk Criteria

A student is flagged as at-risk if they meet ANY of these criteria:
- Average grade below 10/20
- 5 or more unjustified absences

### Rule-Based Approach Benefits

- **Testable**: Can be tested without external API dependencies
- **Predictable**: Consistent behavior explainable to teachers/admins
- **Reliable**: Groq outage doesn't block detection, only email generation
- **Transparent**: Clear reasons for risk flagging

## Running the Service

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The service will:
1. Start the Express server on the configured port (default: 3006)
2. Automatically start the risk scheduler if `RISK_SCHEDULER_ENABLED=true`

## API Endpoints

### POST `/risk/check`
Manually trigger a risk check for all students.

**Response:**
```json
{
  "totalStudentsChecked": 100,
  "totalAtRisk": 8,
  "results": [
    {
      "studentId": "3",
      "nom": "Trabelsi",
      "prenom": "Amira",
      "reasons": [
        {
          "type": "grades",
          "detail": "Moyenne de 8.5/20, en dessous du seuil de 10/20"
        }
      ],
      "emailSent": true,
      "emailError": null
    }
  ],
  "ranAt": "2024-01-15T10:00:00Z"
}
```

### GET `/health`
Health check endpoint.

**Response:**
```json
{
  "status": "Risk Agent Service is running"
}
```

## Scheduled Execution

The service uses node-cron for scheduled risk analysis:

### Default Schedule
- **Frequency**: Daily at 8:00 AM
- **Timezone**: Configurable (default: local timezone)

### Scheduler Configuration

The scheduler can be configured in `src/jobs/scheduler.js`:
- Cron expression for schedule
- Timezone settings
- Error handling and logging

### Disable Scheduler

To disable automatic scheduling:
```env
RISK_SCHEDULER_ENABLED=false
```

## Data Flow

```
1. Load Student Data
   ↓
2. Evaluate Against Thresholds
   ↓
3. Identify At-Risk Students
   ↓
4. Generate Personalized Email (Groq API)
   ↓
5. Send Email Alert (SMTP)
   ↓
6. Log Results
```

## Mock Data

When using `USE_MOCK_DATA=true`, the service uses pre-populated student data from `src/data/mockStudents.js`. This includes:
- Student information (names, emails, groups)
- Academic records (grades, absences)
- Simulated risk scenarios

## Integration

The Risk Agent Service integrates with:
- **User Service**: For student information (Phase 2)
- **Academic Service**: For grades and attendance data (Phase 2)
- **Groq API**: For AI-powered email generation
- **SMTP Server**: For email delivery

## Deployment Considerations

### Performance
- Schedule risk checks during off-peak hours
- Implement batch processing for large student populations
- Monitor execution time and optimize if needed
- Consider parallel processing for email sending

### Reliability
- Implement retry logic for failed email deliveries
- Log all risk check results for audit purposes
- Monitor scheduler execution to ensure it's running
- Set up alerts for failed risk checks

### Email Deliverability
- Use legitimate SMTP configuration
- Implement rate limiting for email sending
- Monitor bounce rates and spam complaints
- Consider using email service providers (SendGrid, Mailgun)

### Cost Management
- Monitor Groq API usage for email generation
- Implement caching for repeated risk scenarios
- Consider batch email generation to reduce API calls
- Set up cost alerts for both Groq and email services

### Git Best Practices
- Never commit `.env` files
- Add `.env` to `.gitignore`
- Use `.env.example` as a template
- Keep production secrets in CI/CD environment variables
- Document any custom threshold configurations

## Troubleshooting

### Scheduler Not Running
- Verify `RISK_SCHEDULER_ENABLED=true`
- Check cron expression syntax
- Review service logs for startup errors
- Ensure service has proper permissions

### Email Sending Issues
- Verify SMTP credentials are correct
- Check SMTP server connectivity
- Review email provider's sending limits
- Check spam filters and blacklist status

### Groq API Issues
- Verify API key is valid and has credits
- Check Groq API status page
- Review rate limits and quotas
- Implement fallback messages if API fails

### Risk Detection Issues
- Verify student data is being loaded correctly
- Check threshold configurations
- Review risk engine logic in `src/services/riskEngine.js`
- Test with known at-risk scenarios

## Testing

Test the service with curl:

```bash
# Manual risk check
curl -X POST http://localhost:3006/risk/check

# Health check
curl http://localhost:3006/health
```

## Configuration Examples

### Custom Risk Thresholds

Modify thresholds in `src/services/riskEngine.js`:

```javascript
const DEFAULT_THRESHOLDS = {
  averageGradeBelow: 8,   // Stricter grade threshold
  absencesAtOrAbove: 3,   // Stricter attendance threshold
};
```

### Custom Schedule

Modify cron expression in `src/jobs/scheduler.js`:

```javascript
// Run every 6 hours
cron.schedule('0 */6 * * *', async () => {
  // Risk check logic
});
```

## Future Enhancements

- Integration with real User and Academic services
- Webhook notifications for real-time alerts
- Student risk trend analysis over time
- Customizable risk thresholds per group/program
- Multi-language email support
- Parent notification system
- Dashboard for risk analytics
- Historical risk data tracking
- Intervention recommendation system

## License

ISC
