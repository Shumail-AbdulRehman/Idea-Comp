# Project: PitchRank — Real-Time Pitch Evaluation and Judging Platform

## 1. Project Overview

Build a complete, functional, modern, and professional web application for managing the judging process of a pitching competition.

The application will allow three judges to independently evaluate approximately 20–25 participating teams based on predefined judging parameters. Each judge will assign a score between 1 and 5 for every evaluation parameter.

The system must automatically calculate scores, aggregate evaluations from all three judges, and display a real-time leaderboard showing the current rankings of participating teams.

This is currently an MVP intended for demonstration. The actual team information, judge credentials, competition name, and evaluation parameters are not available yet.

Therefore, use realistic dummy data and design the system so that all this information can easily be replaced or configured later without changing the core application logic.

## 2. Technology Stack

Use the following technology stack:

### Frontend
- React.js with TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- TanStack React Query
- Lucide React icons
- React Hook Form and Zod

### Backend
- Node.js
- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- Socket.IO for real-time communication

### Authentication
- JWT-based authentication
- HTTP-only cookies
- bcrypt password hashing
- Role-based access control

### Deployment
- Docker
- Docker Compose
- Environment variables for configuration

Use a clean, modular monolithic architecture. Do not introduce unnecessary microservices, Redis, message queues, or other infrastructure.

## 3. Design and User Experience

Create a premium, modern SaaS-style dashboard that looks like a professionally developed competition management platform rather than a basic university project.

Design requirements:

- Clean and minimal interface.
- Professional typography using Inter or Geist.
- White and light-gray backgrounds.
- Dark navy text.
- Blue or indigo primary accent color.
- Subtle borders and shadows.
- Consistent spacing and visual hierarchy.
- Rounded cards and interactive components.
- Smooth but minimal animations.
- Professional data tables.
- Responsive desktop, tablet, and mobile layouts.
- Collapsible sidebar.
- Loading skeletons.
- Toast notifications.
- Meaningful empty states.
- Proper error handling.

Prioritize usability because judges will be evaluating teams during live presentations. The scoring interface should require as few clicks as possible.

Avoid excessive gradients, oversized headings, unnecessary animations, and decorative elements that distract from the judging process.

## 4. User Roles

Implement two user roles.

### Judge

Judges should be able to:

- Log in using predefined credentials.
- View all participating teams.
- View team information.
- Evaluate each team independently.
- Save incomplete evaluations as drafts.
- Submit completed evaluations.
- View their own submitted evaluations.
- Track their evaluation progress.
- View the live leaderboard.
- See team rankings and evaluation completion status.
- Log out securely.

### Admin / Organizer

The admin should be able to:

- Manage participating teams.
- Add, update, and deactivate judge accounts.
- Configure evaluation parameters.
- Configure competition information.
- Set the currently presenting team.
- Monitor judging completion.
- Unlock submitted evaluations when necessary.
- Start and close the judging session.
- Reset demonstration data.

The leaderboard and team placements must only be accessible to authenticated judges. There should be no public leaderboard or participant portal.

Do not implement public user registration.

## 5. Demo Data

Since actual competition information is currently unavailable, create a database seed script.

Generate 24 fictional participating teams with realistic project names and descriptions.

Example teams:

- Team Nexus — AI-Powered Healthcare Assistant
- Team Alpha — Smart Agriculture Platform
- Team Innovators — Intelligent Waste Management
- Team Vision — Digital Education Platform
- Team Phoenix — Financial Inclusion Solution
- Team Horizon — Smart Energy Monitoring
- Team Quantum — AI Security Platform
- Team Nova — Intelligent Transportation System

Generate the remaining fictional teams across different industries and technology categories.

Each team should contain:

- Unique ID
- Team number
- Team name
- Project title
- Short project description
- Team leader name
- Team members
- Organization or university
- Presentation order
- Active status

Create three demonstration judge accounts:

| Judge | Email | Password |
|---|---|---|
| Judge 1 | judge1@pitchrank.demo | Judge1@Demo123 |
| Judge 2 | judge2@pitchrank.demo | Judge2@Demo123 |
| Judge 3 | judge3@pitchrank.demo | Judge3@Demo123 |

Create one demonstration admin account:

- Email: admin@pitchrank.demo
- Password: Admin@Demo123

These credentials must be for local demonstration purposes only. Store hashed passwords in the database and allow credentials to be replaced before production deployment.

Do not hardcode credentials, teams, or judging parameters into frontend components.

## 6. Authentication Page

Create a professional login page containing:

- PitchRank branding
- Competition name
- Email input
- Password input
- Show/hide password button
- Sign-in button
- Form validation
- Authentication error messages
- Loading state
- Secure session handling

For demonstration purposes, provide quick-login buttons for Judge 1, Judge 2, Judge 3, and Admin.

These buttons should only appear when demo mode is enabled.

After authentication, redirect users to their respective dashboards.

## 7. Judge Dashboard

Create a comprehensive dashboard for each judge.

The sidebar should contain:

- Overview
- Participating Teams
- My Evaluations
- Live Leaderboard
- Logout

The top navigation bar should contain:

- Competition name
- Current judge's name
- Live connection indicator
- Profile menu

### Dashboard Statistics

Display four primary statistic cards:

- Total Teams
- Evaluated Teams
- Remaining Teams
- Evaluation Progress

For example:

- Total Teams: 24
- Evaluated Teams: 8
- Remaining Teams: 16
- Evaluation Progress: 33%

Include a visual progress bar showing the judge's individual evaluation completion percentage.

### Currently Presenting Team

Display a prominent card showing the team currently presenting.

Include:

- Team number
- Team name
- Project title
- Presentation status
- Evaluate Team button

When the organizer changes the currently presenting team, this card should automatically update for all judges.

### Recent Evaluations

Display the judge's most recently submitted evaluations with their submission time, team name, score, and status.

## 8. Participating Teams Page

Create a professional team directory using either a responsive card layout or a data table.

Include the following information:

- Team number
- Team name
- Project title
- Presentation order
- Individual evaluation status
- Overall evaluation completion
- Action button

Use the following evaluation statuses:

- Not Started
- Draft
- Submitted

Also display overall evaluation progress, such as:

- 0/3 Judges
- 1/3 Judges
- 2/3 Judges
- 3/3 Judges

Provide:

- Search functionality
- Status filters
- Sorting by presentation order
- Sorting by evaluation status
- Evaluate button
- Continue Evaluation button
- View Evaluation button

Evaluation status must be independent for every judge.

For example, Judge 1 may have evaluated Team Alpha while Judge 2 has not. The system must correctly represent each judge's individual progress.

## 9. Evaluation Parameters

The actual judging parameters will be provided later.

For now, create six temporary evaluation parameters:

1. Innovation and Creativity
2. Problem Understanding
3. Technical Implementation
4. Feasibility and Scalability
5. Impact and Value Proposition
6. Pitch and Presentation

Store all evaluation parameters in the database.

Each parameter should support:

- Name
- Description
- Display order
- Active status

For the MVP, all parameters should have equal importance.

Do not introduce weighted scoring at this stage.

The scoring interface must dynamically render parameters retrieved from the backend.

If the administrator later changes the number of parameters from six to eight, the application should automatically display eight parameters without any frontend code changes.

Prevent parameters from being modified once official judging has started unless the competition is explicitly reset or returned to its setup phase.

## 10. Team Evaluation Interface

This is the most important page of the application.

Create a clean and extremely user-friendly evaluation interface.

Display the team's name, team number, project title, members, and project description at the top.

Below the team information, display the evaluation parameters.

Each evaluation parameter must have five horizontally arranged selectable score buttons.

Example:

```text
Innovation and Creativity
How original and innovative is the proposed solution?

  [ 1 ]    [ 2 ]    [ 3 ]    [ 4 ]    [ 5 ]


Technical Implementation
How effectively has the solution been implemented?

  [ 1 ]    [ 2 ]    [ 3 ]    [ 4 ]    [ 5 ]
```

### Scoring Scale

| Score | Meaning |
|---|---|
| 1 | Poor |
| 2 | Below Average |
| 3 | Average |
| 4 | Good |
| 5 | Excellent |

Display a small scoring legend above the evaluation form.

### Score Button Behavior

- Display all five buttons in a single horizontal row.
- Each parameter should allow only one selected score.
- Selected buttons should have a solid primary background and clear visual distinction.
- Unselected buttons should have subtle borders.
- Judges should be able to change their selected score before submitting.
- Scores should not be selected by default.
- Every parameter must receive a score before submission.
- Score buttons must be large enough for touchscreen devices.
- Do not use dropdown menus, sliders, or numeric text inputs for scoring.

### Evaluation Summary

Include a live evaluation summary showing:

- Parameters completed
- Total parameters
- Current score
- Maximum possible score
- Completion percentage

For example:

```text
Evaluation Summary

Parameters Completed: 6/6

Current Score: 26/30

Completion: 100%
```

Update this summary immediately whenever a judge selects or changes a score.

### Additional Comments

Provide an optional textarea for judges to enter feedback or remarks about the team.

### Evaluation Actions

Include the following buttons:

- Save Draft
- Submit Evaluation
- Back to Teams

Automatically save evaluation drafts to the backend using a short debounce interval.

Display an autosave indicator.

Before final submission, display a confirmation dialog containing the total score and asking the judge to confirm submission.

Once submitted, the evaluation should become read-only.

Only an authorized administrator should be able to unlock it for modification.

After successful submission, provide an option to evaluate the next team in presentation order.

## 11. Score Calculation Logic

Every parameter has a minimum score of 1 and a maximum score of 5.

Assuming there are six evaluation parameters, the maximum score from a single judge is:

```text
Maximum Judge Score = Number of Parameters × 5

6 × 5 = 30
```

Calculate each judge's total score by adding all selected parameter scores.

Example:

```text
Innovation:              5
Problem Understanding:   4
Technical Implementation:5
Feasibility:             4
Impact:                  4
Presentation:            5

Total Judge Score:       27/30
```

Calculate the final team score by aggregating all three judges' submitted scores.

Example:

```text
Judge 1: 27/30
Judge 2: 25/30
Judge 3: 28/30

Combined Score: 80/90
Average Score:  26.67/30
Percentage:     88.89%
```

Use the following formulas:

```text
Judge Score = Sum of all parameter scores

Team Score = Sum of all three judges' submitted scores

Maximum Team Score =
Number of Parameters × 5 × Number of Judges

Average Score =
Team Score / Number of Judges

Percentage =
(Team Score / Maximum Team Score) × 100
```

All calculations must be performed and validated on the backend.

The frontend should not be treated as the authoritative source of scores or rankings.

## 12. Ranking and Tie Handling

Automatically rank teams based on their combined total scores in descending order.

Implement dense ranking.

If two or more teams receive exactly the same combined score, they must share the same rank.

The next distinct score should receive the next consecutive rank.

Example:

| Rank | Team | Combined Score |
|---|---|---:|
| 1 | Team Alpha | 85 |
| 1 | Team Nexus | 85 |
| 2 | Team Phoenix | 82 |
| 3 | Team Vision | 79 |
| 3 | Team Horizon | 79 |
| 4 | Team Quantum | 76 |

Do not implement automatic tie-breaking.

Do not assign a higher rank based on submission time, alphabetical order, or individual parameters.

Teams with identical total scores must receive identical placements.

Use exact integer combined scores for ranking instead of rounded percentages or averages.

For teams with incomplete evaluations, display their evaluation progress but do not assign them an official rank until all three judges have submitted their evaluations.

## 13. Real-Time Leaderboard

Create a dedicated private leaderboard page accessible only to authenticated judges.

The leaderboard should update automatically whenever a judge submits an evaluation or a previously submitted evaluation is unlocked or updated.

Use Socket.IO for real-time synchronization.

Do not require judges to manually refresh the page.

### Leaderboard Summary

Display summary cards showing:

- Total Participating Teams
- Fully Evaluated Teams
- Pending Evaluations
- Judging Progress

### Top-Ranked Teams

Create a visually appealing section highlighting teams ranked first, second, and third.

Use:

- Gold accents for first place
- Silver accents for second place
- Bronze accents for third place

Correctly support multiple teams sharing the same placement.

Do not assume there can only be one team at each rank.

### Leaderboard Table

Display a professional table with the following columns:

| Rank | Team | Judge 1 | Judge 2 | Judge 3 | Total | Percentage | Status |
|---|---|---|---|---|---|---|---|
| 1 | Team Alpha | 28 | 29 | 28 | 85/90 | 94.44% | Complete |
| 1 | Team Nexus | 29 | 28 | 28 | 85/90 | 94.44% | Complete |
| 2 | Team Phoenix | 27 | 28 | 27 | 82/90 | 91.11% | Complete |
| — | Team Vision | 26 | Pending | 27 | — | — | 2/3 Judges |

Sort completed teams by their official rank.

Display incomplete teams separately below completed teams.

Highlight shared rankings using a small "Tied" badge.

Include:

- Live status indicator
- Last updated timestamp
- Smooth ranking transitions
- Team search
- Evaluation completion filters

To reduce judging bias, hide other judges' individual scores for any team that the current judge has not submitted an evaluation for.

Enforce this restriction on the backend, not merely through the user interface.

## 14. Real-Time Communication

Implement Socket.IO to synchronize the application across connected users.

Support events such as:

- `evaluation:submitted`
- `evaluation:unlocked`
- `leaderboard:updated`
- `team:updated`
- `presentation:changed`
- `competition:status-changed`

Expected behavior:

1. Judge 1 submits an evaluation.
2. The backend validates and saves the evaluation.
3. The backend calculates updated scores.
4. The backend recalculates team rankings.
5. A real-time update is broadcast to authorized clients.
6. Connected dashboards retrieve their permitted updated information.
7. The leaderboard and evaluation progress update automatically.

Authenticate all WebSocket connections.

Use authorized socket rooms.

Do not broadcast sensitive judge information, passwords, private comments, or unrestricted scores to unauthorized clients.

Handle automatic reconnection and refresh relevant data after reconnection to prevent stale leaderboard information.

## 15. Admin Dashboard

Create a separate administration interface.

The admin sidebar should contain:

- Overview
- Manage Teams
- Manage Judges
- Evaluation Parameters
- Presentation Control
- Competition Settings

### Manage Teams

Support:

- Add team
- Edit team
- Deactivate team
- Update presentation order
- Import teams using CSV
- Preview and validate imported data

This will allow the actual list of participating teams to be imported later.

### Manage Judges

Support:

- Create judge accounts
- Update judge information
- Reset passwords
- Activate or deactivate accounts

### Evaluation Parameters

Support:

- Add parameters
- Edit parameters
- Remove parameters during setup
- Reorder parameters
- Edit parameter descriptions
- Preview the scoring interface

The scoring range should remain fixed at 1–5.

### Presentation Control

Allow the administrator to:

- Select the currently presenting team
- Move to the next team
- Move to the previous team
- View judging completion for each team
- Track which judges have submitted evaluations
- Unlock an evaluation when necessary

### Competition Settings

Allow configuration of:

- Competition name
- Competition description
- Organizer name
- Competition logo
- Competition date
- Competition status

Supported competition statuses:

- Setup
- Judging in Progress
- Completed

Provide controls to start and close judging.

Once judging is completed, prevent further evaluation submissions unless an authorized action reopens the competition.

## 16. Database Architecture

Use PostgreSQL and Prisma ORM.

Create the following database models:

### User

- id
- name
- email
- passwordHash
- role
- isActive
- createdAt
- updatedAt

### Competition

- id
- name
- description
- logoUrl
- organizerName
- eventDate
- status
- currentTeamId
- createdAt
- updatedAt

### CompetitionJudge

- id
- competitionId
- judgeId
- createdAt

### Team

- id
- competitionId
- teamNumber
- name
- projectTitle
- description
- teamLeader
- members
- organization
- presentationOrder
- isActive
- createdAt
- updatedAt

### EvaluationParameter

- id
- competitionId
- name
- description
- displayOrder
- isActive
- createdAt
- updatedAt

### Evaluation

- id
- competitionId
- judgeId
- teamId
- status
- comments
- submittedAt
- createdAt
- updatedAt

### EvaluationScore

- id
- evaluationId
- parameterId
- score
- createdAt
- updatedAt

### AuditLog

- id
- userId
- competitionId
- action
- entityType
- entityId
- metadata
- createdAt

Implement appropriate database relationships, foreign keys, indexes, and constraints.

Ensure:

- Each judge can have only one evaluation per team per competition.
- Each evaluation can have only one score per parameter.
- Scores must be integers between 1 and 5.
- Evaluations must belong to valid teams and assigned judges within the same competition.
- Draft evaluations do not contribute to official rankings.
- Concurrent submissions cannot create duplicate evaluations.
- Submitted evaluations are protected against unauthorized modifications.

Calculate the leaderboard dynamically from submitted evaluations. Do not create a separate authoritative leaderboard table.

## 17. API Architecture

Create organized REST API endpoints for:

```text
/api/auth
/api/competitions
/api/teams
/api/judges
/api/parameters
/api/evaluations
/api/leaderboard
/api/admin
```

Use separate route, controller, service, middleware, and validation layers.

Implement centralized error handling and consistent API response structures.

Validate all incoming requests using Zod.

Use database transactions when submitting evaluations.

Ensure that draft autosaves cannot accidentally overwrite an already submitted evaluation.

## 18. Security Requirements

Implement the following:

- Password hashing using bcrypt.
- Secure HTTP-only authentication cookies.
- Role-based authorization middleware.
- Competition-level access control.
- Server-side request validation.
- Login rate limiting.
- Secure CORS configuration.
- CSRF protection where applicable.
- Authenticated WebSocket connections.
- Protection against duplicate evaluations.
- Prevention of unauthorized score modification.
- Audit logging for administrative actions.
- No public leaderboard API.
- No exposure of password hashes.
- No hardcoded production secrets.

Judges must only be able to submit or modify their own evaluations.

Users must not be able to bypass evaluation restrictions by directly calling backend APIs.

## 19. Demonstration Mode

Create a polished demonstration experience that works immediately after starting the application.

Seed:

- One demonstration competition.
- 24 participating teams.
- Three judge accounts.
- One administrator account.
- Six temporary evaluation parameters.
- Several completed evaluations.
- Several partially evaluated teams.
- Several unevaluated teams.
- At least two teams sharing first place.
- At least one additional tie at a lower rank.

The seeded evaluations must be internally consistent with their individual parameter scores.

Provide a demonstration reset functionality to restore the initial state.

Make it possible to open Judge 1 and Judge 2 in separate browsers and demonstrate live synchronization between their dashboards.

## 20. Testing Requirements

Implement automated tests for critical business logic.

Cover:

- Correct individual score calculation.
- Correct combined team score.
- Correct percentage calculation.
- Equal scores receiving equal rankings.
- Dense ranking sequences such as 1, 1, 2, 3, 3, 4.
- Multiple teams sharing first place.
- Incomplete teams receiving no official rank.
- Draft scores being excluded from rankings.
- Rejection of scores below 1 or above 5.
- Prevention of duplicate evaluations.
- Prevention of unauthorized evaluation modifications.
- Prevention of unauthorized leaderboard access.
- Dynamic evaluation parameter counts.
- Recalculation after evaluations are unlocked.

## 21. Final Deliverables

Deliver a complete working application, not merely static UI screens or a prototype.

Include:

- Functional frontend
- Functional backend
- PostgreSQL database
- Prisma schema and migrations
- Database seed script
- Authentication and authorization
- Real-time Socket.IO integration
- Judge dashboard
- Team evaluation interface
- Live leaderboard
- Admin dashboard
- Docker Compose configuration
- `.env.example` file
- Automated tests
- Comprehensive README documentation

The application should be runnable using straightforward setup instructions.

Preferably, the entire system should start using:

```bash
docker compose up --build
```

Include documentation explaining how to:

- Run the application.
- Log in using demonstration accounts.
- Replace demonstration teams with actual teams.
- Configure actual judge credentials.
- Replace temporary evaluation parameters.
- Change competition branding.
- Disable demonstration mode.
- Deploy the application securely.

## 22. Implementation Instructions

Before implementing, establish the application architecture, database schema, route structure, and reusable component structure.

Then implement the complete application in logical phases.

Prioritize:

1. Authentication and database.
2. Judge dashboard and team directory.
3. Evaluation interface.
4. Score calculation and ranking logic.
5. Real-time leaderboard.
6. Admin management functionality.
7. Demonstration data and testing.
8. UI refinement and deployment.

Do not leave core functionality as placeholders, TODO comments, or mocked frontend responses.

Make reasonable implementation decisions where minor details are unspecified.

Ensure all team information, judge information, evaluation parameters, and competition branding are configurable.

The final result should be a polished, reliable, responsive, and demonstration-ready MVP that can later be converted into a production-ready competition judging platform using actual competition data.
