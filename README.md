# PitchRank

PitchRank is the RIXON 26 software pitching competition's judging desk. Its sole scorecard has ten official criteria, worth up to 50 points per judge or 150 per team. Each of the three judges submits a separate ballot. Organizers can advance the stage, track missing ballots and close the event once every required evaluation is submitted.

## Local setup

Requires Node 24 and a reachable PostgreSQL database. A local database or a managed connection both work. Install dependencies and make a local environment file:

```sh
npm ci
cp .env.example .env
```

Fill in your PostgreSQL connection URL and create a random session secret using `openssl rand -hex 32`. Export the values in each terminal you use, then apply the migration:

```sh
set -a
. ./.env
set +a
npm run check:local
npm run db:migrate -w @pitchrank/api
```

### Initialize and open the competition

Use a fresh competition database for the event. Set `ORGANIZER_EMAIL`, `ORGANIZER_NAME` and `ORGANIZER_PASSWORD` in your exported environment. The bootstrap password needs at least 12 characters. Quote values containing spaces in `.env`.

```sh
npm run db:init -w @pitchrank/api
unset ORGANIZER_PASSWORD
npm run build
API_PORT=5173 npm start
```

Bootstrap creates the organizer and the official rubric. Teams and judge seats start empty. Remove the bootstrap password from the local environment file after initialization.

Express serves both the browser app and its API. Sign in with the organizer email and password. If you change the port or host, update `API_PORT` and `APP_ORIGIN` to match your browser. [Open sign-in](http://localhost:5173/sign-in)

### Set up and run judging

1. Open **Judges** to create the three accounts. Enter a name and password for each judge. PitchRank assigns each judge a seat and a unique sign-in ID such as `PR-17A9B2C4D6E8`. Share the ID and password privately with that judge.
2. In **Teams**, add the entry ID, project title, pitch number, track, team size, lead details and business model. Add each additional member’s name, SAP ID and email. The authenticated team profile includes registration details, the business brief, contact fields and the original workbook member notes.
3. Remove any unwanted team or judge before you select **Start judging** in **Presentation**. Starting locks the roster, pitch order and judge assignments. Disabling a judge later revokes their sign-in access and keeps their scores in the standings. If they still owe ballots, re-enable the account so they can finish.
4. Judges score all ten official criteria, review their choices and submit once. Scores stay in the open form until confirmation. A submitted evaluation is permanent. The organizer can close judging after all three judges submit for every team.

Judges sign in with their generated ID and password. Organizer sign-in uses email and password. Upgrading an existing real judge account grants it an ID and preserves its password. The organizer can find the ID in **Judges**.

The visible event views refresh about every four seconds using HTTP and also refresh when you return to the tab.

### Import the registration workbook

The RIXON 26 importer matches the Registration Roster and Startup Business Models sheets by Entry ID and uses that order for pitch positions. It reads the data worksheets and prints a count-only preview by default.

```sh
python3 scripts/import-rixon-workbook.py /path/to/registration.xlsx
```

To apply the preview, export `DATABASE_URL`, `COMPETITION_SLUG` and `ORGANIZER_EMAIL`, apply the existing migrations and run the command again with `--apply`. The configured event must be in Setup. The first run requires an empty roster, and repeating the same import preserves the roster. Original additional-member notes are available to the organizer alongside review cues for incomplete structured information.

### Import teams from CSV

Use the required columns `name,project,pitchOrder`. You can also include `description,teamLead,organization,members`. Enter members as a JSON array in a single CSV cell. Double each inner quote when writing the CSV by hand and store SAP IDs as strings to preserve leading zeroes.

```csv
name,project,pitchOrder,members
Example Team,Example Project,1,"[{""name"":""Example Member"",""sap"":""001234"",""email"":""member@example.org""}]"
```

Preview the proposed roster before importing. A confirmed import replaces the setup roster.

## Verification and release

- `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.
- Include PostgreSQL checks by setting `PITCHRANK_TEST_DATABASE_URL` to a migrated disposable database.
- The browser suite uses a disposable database. Set `PITCHRANK_E2E_DATABASE_URL` to a PostgreSQL database whose name ends in `_e2e`, then run `npx playwright install chromium` and `npm run test:e2e`. The suite starts both servers and provisions its own fixtures in that database. [Browser verification spec](specs/judging-simplification/33-e2e-suite.md)
- Build the application with `npm run build`. Set `NODE_ENV=production`, an HTTPS `APP_ORIGIN`, `DATABASE_URL` and `SESSION_SECRET`, then run `npm start`. Put the server behind your TLS endpoint, preserve the HTTP Host header and set the bind address for your deployment. The health endpoint is `/api/health`.

[Workbook registration specs](specs/registration-workbook/README.md) · [Judging revision](specs/judging-simplification/README.md) · [Implementation status](specs/judging-simplification/PROGRESS.md) · [Initial release specs](specs/README.md) · [Design](DESIGN.md) · [Official rubric](docs/planning/rixon26-rubric.md)
