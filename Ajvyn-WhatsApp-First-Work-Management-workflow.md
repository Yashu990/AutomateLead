# Ajvyn: WhatsApp-First Work Management Workflow

Source: `C:\Users\govin\Downloads\Ajvyn-WhatsApp-First-Work-Management.pdf`

## Overview

Ajvyn is an AI-powered, WhatsApp-first work management platform. Teams can create, assign, and track work without switching to complex dashboards.

Core idea: run projects where teams already live: WhatsApp.

## Target Audience

- Startups and SMBs
- Agencies and development teams

## Problem Statement

Teams struggle with work management when tools are too heavy or scattered:

- Tool overload: Jira and ClickUp can feel heavy for lean teams.
- Low adoption: team members ignore dashboards and miss updates.
- Context switching: work gets scattered across apps and channels.

## Solution Overview

Ajvyn keeps creation, coordination, and tracking inside WhatsApp. AI helps organize the workflow.

High-level flow:

1. Create tasks in WhatsApp.
2. AI organizes task details and intent.
3. Assign owners and due dates.
4. Track status in the same WhatsApp thread.
5. Send reminders and real-time alerts.
6. Deliver work with fewer tool switches.
7. Use the optional dashboard only when a high-level view is needed.

## Key Features

### Task Creation

- Create tasks directly in chats.
- Capture work quickly with minimal friction.

### Assign and Track

- Assign owners.
- Add due dates.
- Track task status in-thread.

### Bug Tracking

- Log bugs.
- Prioritize issues.
- Resolve bugs with updates posted back to WhatsApp.

### AI Automation

- Parse task intent and metadata.
- Keep momentum with automatic reminders.

### Real-Time Alerts

- Send instant notifications when changes happen.
- Help teams avoid missed deadlines.

### Optional Dashboard

- Provide a high-level overview.
- Use only when needed.

## Use Cases

### Companies

- Run daily stand-ups in WhatsApp.
- Manage project updates and approvals.
- Handle bug triage during sprints.

### Agencies

- Convert client requests into tasks.
- Keep status loops inside WhatsApp.
- Improve turnaround time with fewer tools.

## Competitive Advantage

- WhatsApp-native: work happens where users already are.
- AI-driven: task details are understood automatically.
- Tool reduction: lowers Jira and ClickUp complexity for lean teams.

## Pricing and Offer

- Simple plan: INR 2,999 per company per month.
- Unlimited users included.
- Two months free for early customers.
- Early trial supports risk-free onboarding.

## Go-To-Market Strategy

Focus on high-intent channels, proof, and simple self-serve onboarding.

## Future Vision

- Schools: class tasks through WhatsApp.
- Field operations: dispatch and checklist workflows.
- Global expansion: multi-language support.

## Conclusion

Ajvyn lets teams manage the entire workflow inside WhatsApp. The product promise is simpler, faster work management with better adoption.

Primary calls to action:

- Activate 2-month free trial.
- Book a 20-minute demo.

## Checked Notes

The workflow is clear at a business-proposal level, but it needs more product detail before implementation:

- Define user roles: admin, manager, team member, client, or guest.
- Define exact WhatsApp task commands or message patterns.
- Clarify how AI extracts assignee, due date, priority, status, and bug details.
- Add task lifecycle states, such as new, assigned, in progress, blocked, done, and reopened.
- Clarify whether WhatsApp groups, 1:1 chats, or both are supported.
- Define reminder rules and escalation behavior.
- Define what data appears in the optional dashboard.
- Add onboarding and billing steps for the two-month free trial.

## Completed Workflow Specification

This section turns the proposal into a practical workflow for product planning and development.

### User Roles

- Company admin: creates the workspace, connects WhatsApp, manages users, manages billing, and controls workspace settings.
- Manager: creates tasks, assigns owners, changes due dates, reviews progress, and receives overdue or blocked-task alerts.
- Team member: receives assigned tasks, updates task status, adds comments, and marks work as blocked or done.
- Client or guest: sends requests inside approved client groups and receives limited updates when enabled.

### Supported WhatsApp Contexts

Ajvyn should support both WhatsApp groups and direct 1:1 bot chat.

- Group chat is best for project teams, agency-client work, standups, approvals, and bug triage.
- Direct bot chat is best for personal task capture, private reminders, and quick status updates.
- Client groups should be approved by an admin before they can create tracked work.

For MVP, support group chat and direct bot chat first.

### Task Creation Workflow

1. User sends a task message in WhatsApp.
2. Ajvyn checks whether the message is a task request.
3. Ajvyn extracts task title, assignee, due date, priority, task type, and project.
4. If important details are missing, Ajvyn asks a short follow-up question.
5. Ajvyn creates the task.
6. Ajvyn confirms the task in WhatsApp.
7. Assignee receives a task notification.
8. Manager sees the task in WhatsApp summaries and the optional dashboard.

Example natural-language task:

```text
Ajvyn, create task for Rahul to fix login bug by Friday high priority.
```

Expected extracted fields:

- Title: Fix login bug
- Assignee: Rahul
- Due date: Friday
- Priority: High
- Type: Bug
- Source: WhatsApp chat

Example command:

```text
/task Fix login bug @Rahul due Friday priority high
```

Alternative shortcut:

```text
todo: Fix login bug @Rahul Friday
```

Minimum fields required:

- Task title
- Creator
- Source chat

Optional fields:

- Assignee
- Due date
- Priority
- Project
- Task type
- Description
- Attachments

If the assignee is missing, Ajvyn should create the task as unassigned and notify the manager.

### AI Detection Rules

Ajvyn should create tasks automatically only when one of these conditions is true:

- Message uses a command such as `/task`, `todo:`, or `bug:`.
- Message mentions Ajvyn directly.
- Manager replies to a message with `make task`, `create task`, or similar intent.
- Workspace setting allows AI auto-detection and the message clearly contains an actionable request.

If the AI is not confident, Ajvyn should ask:

```text
Should I create a task from this? Reply yes or no.
```

### Task Lifecycle

Recommended task states:

- New: task was created.
- Assigned: owner is set.
- In Progress: work has started.
- Blocked: work cannot continue without help.
- In Review: work is ready for review or approval.
- Done: work is complete.
- Reopened: completed task needs more work.
- Cancelled: task is no longer needed.

Default flow:

```text
New -> Assigned -> In Progress -> In Review -> Done
```

Exception flow:

```text
Any active state -> Blocked -> In Progress
Done -> Reopened -> In Progress -> In Review -> Done
Any active state -> Cancelled
```

### WhatsApp Status Updates

Users should update tasks with short WhatsApp replies.

Examples:

```text
started AJV-102
blocked AJV-102 waiting for API key
done AJV-102
reopen AJV-102 issue still happening on mobile
```

Ajvyn should confirm each update:

```text
Updated AJV-102 to Blocked.
Reason: waiting for API key.
Manager notified.
```

If the task ID is missing, Ajvyn should infer the task from the replied-to message. If that is not possible, Ajvyn should ask the user to choose from their active tasks.

### Bug Tracking Workflow

Bug example:

```text
bug: checkout button not working on Android. Screenshot attached. High priority.
```

Bug fields:

- Title
- Severity
- Priority
- Environment
- Reproduction steps
- Expected result
- Actual result
- Attachments
- Assignee
- Due date

For MVP, bugs can use the same task model with `type = bug`.

If reproduction steps are missing, Ajvyn should ask:

```text
Can you share the steps to reproduce this bug?
```

### Reminder and Escalation Rules

- Send a reminder 24 hours before due date.
- Send a reminder on the morning of the due date.
- Send an overdue alert when a task passes its due date.
- Notify the manager if a task stays overdue for more than 24 hours.
- Notify the manager immediately when a task is marked Blocked.
- Pause reminders when a task is Done, Cancelled, or In Review.

Reminder example:

```text
Reminder: AJV-102 Fix login bug is due tomorrow.
Reply started, blocked, or done.
```

### Optional Dashboard

The dashboard should support managers and admins, but daily execution should remain inside WhatsApp.

Dashboard should show:

- Total tasks by status
- Overdue tasks
- Blocked tasks
- Tasks by assignee
- Tasks by project
- Recent activity
- Bug list by severity
- Trial and billing status

Dashboard actions:

- Filter tasks
- Open task details
- Reassign tasks
- Change due dates
- Close or reopen tasks
- Export task list

For MVP, make the dashboard mostly read-only with basic task actions.

### Onboarding Workflow

1. Admin starts the two-month free trial.
2. Admin creates the company workspace.
3. Admin connects WhatsApp integration.
4. Admin adds team members.
5. Admin links WhatsApp groups to projects.
6. Ajvyn sends a setup message in each approved group.
7. Team creates the first task using `/task`, `todo:`, or a direct Ajvyn mention.
8. Ajvyn confirms the task and explains basic commands.
9. Manager receives the first daily summary.
10. Admin upgrades after trial or before trial expiry.

Trial and pricing:

- Two months free for early customers.
- INR 2,999 per company per month after trial.
- Unlimited users included.

### MVP Scope

Build first:

- WhatsApp bot or WhatsApp Business API integration
- Company workspace setup
- Team member setup
- Project and group mapping
- Task creation from `/task`, `todo:`, `bug:`, and direct Ajvyn mentions
- AI extraction for title, assignee, due date, priority, and task type
- WhatsApp status updates
- Reminder engine
- Overdue and blocked-task alerts
- Daily manager summary
- Basic dashboard
- Trial and billing state tracking

Defer until later:

- Jira and ClickUp migration
- Advanced analytics
- Custom workflow states per company
- Voice-note transcription
- Multi-language automation
- Complex client permission rules
- Full third-party integrations

### Open Product Decisions

These still need final decisions before development:

- WhatsApp provider: Meta WhatsApp Business API, Twilio, Gupshup, or another provider.
- Whether AI auto-detection should be enabled by default.
- Whether clients can create tasks directly or only suggest them for manager approval.
- Billing gateway and invoice flow.
- Dashboard authentication method.
- Data retention policy for WhatsApp messages and attachments.
- Privacy and consent rules for AI processing.

### Final Recommended Flow

```text
WhatsApp message -> AI extraction -> Task creation -> Assignment -> Status updates -> Reminders -> Completion -> Dashboard summary
```

Ajvyn should keep the main work loop inside WhatsApp. The dashboard should be useful for managers, but it should not become the primary place where team members are expected to work.
