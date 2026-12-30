
# DocLane — Order Tracking & Operations Management

A lightweight operations management application built for DocLane to help its team track orders, identify delays, manage order progression, prioritise daily workloads and communicate efficiently with customers.

Customers can independently check their order status without contacting the operations team.

Built with Next.js, TypeScript, Prisma, SQLite and Vitest.

## Features

### Operations Dashboard

- View orders with their current stage, service, due date and delivery health.
- Identify late and at-risk orders.
- Filter orders to focus on urgent work.
- Automatically calculate deadlines using working days.
- Flag potential duplicate orders and incomplete data.

### Order Workflow Management

- Move orders through Received, Documents Checked, Submitted, Issued and Delivered.
- Place orders on hold with a mandatory reason.
- Release held orders back to their previous stage.
- Prevent invalid stage transitions through server-side validation.
- Maintain an audit history of changes, including who made the change and when.
- Prevent simultaneous updates from accidentally advancing an order twice.

### Today's 10

- Automatically identify the ten highest-priority open orders.
- Rank orders using available working days and remaining workflow steps.
- Consider both service deadlines and customer-requested dates.
- Display a suggested action and explanation for each selected order.
- Show orders that were not selected.

### Custom Daily Work Capacity

An additional feature that allows the operations team to adjust its daily workload based on staff availability and operational requirements.

- Preserves the original Today's 10 as the default view.
- Provides a separate Custom Capacity tab.
- Supports a configurable capacity between 1 and 100 orders.
- Displays total open orders, selected orders and remaining orders.
- Uses the same prioritisation algorithm as Today's 10.
- Validates invalid, missing and repeated capacity inputs.
- Provides a reset option to return to the default capacity.

The capacity is stored in URL parameters, allowing the selected view to be bookmarked or shared without requiring database changes.

### Copyable Customer Status Updates

An additional feature that reduces repetitive customer communication.

- Generates a ready-to-send message directly from the order details page.
- Personalises the message using the customer's first name and order reference.
- Automatically reflects the current order stage.
- Supports all workflow stages, including On Hold and Delivered.
- Provides one-click copying using the browser's native Clipboard API.
- Displays confirmation after a successful copy.
- Provides manual copying instructions if clipboard access fails.
- Excludes internal hold reasons, employee names, customer email addresses and audit history.

The message can be pasted into an email, WhatsApp message or another communication channel. Nothing is sent automatically.

### Customer Tracking Portal

- Customers can check their order using their reference and email address.
- Displays the current stage, progress, target date and next steps.
- Communicates delays without exposing internal operational information.
- Returns the same response for an incorrect email and an unknown reference.

## Run It Locally

### Prerequisites

- Node.js 22.12 or newer
- npm

No external database or additional service is required.

Run the following three commands:

```bash
npm install
npm test
npm run dev
```

The development command automatically applies database migrations and loads the sample data if required.

### Application Routes

| Route | Description |
| --- | --- |
| http://localhost:3000 | Operations dashboard |
| http://localhost:3000/today | Today's 10 |
| http://localhost:3000/today?mode=custom | Custom capacity |
| http://localhost:3000/today?mode=custom&capacity=5 | Custom queue of five orders |
| http://localhost:3000/track | Customer tracking portal |

### Sample Customer Login

Use the following sample details on the customer tracking page:

- Order reference: `PT-1004`
- Email: `lucas.pereira@example.com`

### Additional Commands

```bash
npm run db:reset
```

Resets the database to its original sample data.

```bash
npm run typecheck
```

Checks the project for TypeScript errors.

```bash
npm run build
```

Creates a production build.

## Configuring the Date

The application uses a centrally configured date of 11 January 2027, as specified in the assignment.

To change the date, edit `TODAY` in [`src/config.ts`](src/config.ts).

Set it to `null` to use the real date.

Service targets, the at-risk threshold and the default daily work capacity are also centrally configured.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Next.js | Application framework, pages and API routes |
| React | User interface and interactive components |
| TypeScript | Type safety |
| Prisma | Database access and migrations |
| SQLite | Relational database |
| Vitest | Automated testing |
| CSS | Application styling |
| Clipboard API | Copying customer status updates |
| Git | Version control |

## Project Structure

| Path | Responsibility |
| --- | --- |
| `src/config.ts` | Configurable date, service targets and daily capacity |
| `src/domain/` | Business rules and independent domain functions |
| `src/domain/deadlines.ts` | Deadline and order health calculations |
| `src/domain/workingDays.ts` | Working-day calculations |
| `src/domain/moves.ts` | Workflow transition rules |
| `src/domain/dailyPick.ts` | Daily order prioritisation |
| `src/domain/capacity.ts` | Custom capacity validation |
| `src/domain/customerView.ts` | Customer-facing order information |
| `src/domain/customerUpdate.ts` | Privacy-safe customer message generation |
| `src/domain/warnings.ts` | Data quality warnings |
| `src/server/` | Database access, importing and saving orders |
| `src/components/` | Reusable UI components |
| `src/components/CopyStatusButton.tsx` | Clipboard interaction and copy feedback |
| `src/app/` | Application pages and API routes |
| `src/app/globals.css` | Application styling |
| `prisma/` | Database schema, migrations and sample data |
| `tests/` | Automated unit and integration tests |

## Architecture

The application separates business logic, database operations and presentation.

```text
User Interface
      |
Next.js Pages and API Routes
      |
Business Logic / Domain Functions
      |
Server and Database Layer
      |
Prisma
      |
SQLite
```

Business rules are implemented as independent functions so they can be tested without starting the application.

The customer status update is generated on the server. Only the generated message is passed to the client component responsible for copying it.

The custom capacity feature reuses the existing ranking algorithm rather than creating a second prioritisation system.

## Service Targets

| Service | Target |
| --- | --- |
| Police Certificate | 10 working days |
| Apostille | 7 working days |
| Fingerprint | 3 working days |

Working days are Monday to Friday. Weekends are excluded, and public holidays are not considered.

The first working day after the received date is counted as day one.

## Design Decisions and Assumptions

### Dates and Deadlines

- The day an order arrives never counts. An order received on Saturday has Monday as day one.
- A hold does not stop the deadline clock. The customer is still waiting, and pausing the clock could hide orders that need attention.
- This means an order may become late because of a customer-related delay. PT-1009 illustrates this trade-off.
- A delivered order shows as Delivered even if it was delivered late, because the brief defines late orders as those not yet delivered.
- When a hold ends, the stage's "since" date becomes the date the order returned to that stage. Earlier changes remain in the history.

### Moving Orders

- The API accepts an action (`advance`, `hold` or `release`) rather than an arbitrary target stage.
- This prevents users from skipping workflow stages.
- Each request includes the expected current stage. If two employees attempt to update the same order simultaneously, the second request is rejected when its expected stage is outdated.
- Orders only move forward, except when returning from a hold.
- There is no undo functionality because the brief does not define a reversal workflow.

### Handling Untidy Data

- PT-1003's email contained capital letters and a trailing space. Emails are normalised during import and customer lookup.
- PT-1007 and PT-1008 appear to be potential duplicates. They are flagged rather than automatically merged or deleted because they may represent legitimate separate orders.
- PT-1009 is on hold without a recorded reason. The original missing value is preserved and flagged. New holds require a reason.
- PT-1007, PT-1008 and PT-1011 have customer-requested dates earlier than the service deadline. These are flagged, while late and at-risk classifications continue to follow the assignment's definitions.
- Imported orders begin with an empty audit history because earlier changes cannot be reliably attributed to individual employees.

### Customer Privacy

- Customers can see their service, current stage, progress, next steps and target date.
- Internal hold reasons, staff names, audit history, operational warnings and at-risk labels are excluded.
- Held orders use generic customer-facing explanations.
- Incorrect emails and unknown order references return the same response to reduce order enumeration.
- Copyable customer messages follow the same privacy principles.

### Adjustable Capacity

The original Today's 10 remains unchanged as the default operational recommendation.

However, actual daily capacity can vary because of staff availability, workload or operational constraints.

The custom capacity feature allows the team to adjust the number of selected orders without changing their priority ranking.

Invalid capacity values fall back to the default of ten.

### Customer Communication

Operations staff frequently need to answer customer enquiries about order progress.

Instead of manually writing similar messages repeatedly, the application generates a consistent, personalised update.

Copying rather than automatically sending the message keeps the employee in control of the final communication.

## Part 2: Which 10 Orders?

Today's 10 ranks open orders by time to spare:

> Working days until the deadline − remaining workflow steps

The deadline is the earlier of the service due date and the customer's requested date. Orders with the least time to spare are prioritised, with an explanation and suggested action.

**Why this approach?**

A deadline alone ignores remaining work. An order due in two days with several unfinished stages may require more attention than an order due tomorrow that only needs delivery. The calculation is transparent and easy for staff to challenge.

**Where it can fail**

An overdue order waiting on an external authority may repeatedly appear in the queue even when staff cannot advance it. This can displace an order that could be completed immediately. The model also assumes every remaining step takes one day.

**Questions I would ask the operations manager**

- Which stages can staff directly control?
- How long does each stage usually take?
- Should customer-requested dates carry greater importance?
- How do you currently prioritise held orders?
- What did you prioritise yesterday, and why?

The custom capacity feature extends this approach without changing the original top-ten recommendation.

## Testing

The project uses Vitest for automated unit and integration testing.

The tests cover:

- Working-day and deadline calculations.
- Weekend handling.
- Late and at-risk classifications.
- Valid and invalid order transitions.
- Hold and release behaviour.
- Daily order prioritisation.
- Customer tracking and privacy.
- API behaviour against a real test database.
- Custom capacity validation and boundary conditions.
- Customer message generation for different order stages.
- Exclusion of internal information from customer messages.

Run all tests:

```bash
npm test
```

Run custom capacity tests independently:

```bash
npx vitest run tests/capacity.test.ts
```

Run customer update tests independently:

```bash
npx vitest run tests/customerUpdate.test.ts
```

### Manual Verification

The additional features can be verified through the following scenarios:

1. Open Today's 10 and confirm that the default capacity remains ten.
2. Switch to Custom Capacity and enter five.
3. Confirm that the five highest-priority available orders are selected.
4. Reset the capacity and return to Today's 10.
5. Open an order and copy its customer status update.
6. Paste the message into a text editor.
7. Change the order stage and verify that the message reflects the new stage.
8. Place an order on hold and verify that internal hold reasons are not included in the copied message.

## The Tool That Was New to Me

[Replace this paragraph with the actual tool that was new to you, how you learned it and one specific difficulty you encountered.]

## How I Used AI

I used Claude Code to generate the initial application structure, implement the core requirements, create automated tests and prepare the first draft of the README.

I subsequently used ChatGPT to understand the codebase, troubleshoot development errors and extend the application with two additional features:

- Adjustable daily work capacity alongside Today's 10.
- Copyable, privacy-safe customer status updates.

I implemented these additions manually in VS Code with AI-assisted guidance, including creating new domain functions, integrating React components, updating CSS and adding unit tests.

### An AI-Generated Mistake

The initial test for preventing an order on hold from being advanced still passed after the intended validation rule was removed.

Another validation check rejected the request but incorrectly described the order as already delivered. The test only checked the HTTP status code.

The test was improved to verify the error message as well, ensuring that the correct business rule was being exercised.

### Debugging During Development

While integrating the custom capacity feature, duplicate imports and nested default function declarations caused compilation errors.

I resolved this by replacing the incomplete page implementation with a single valid server component and separating capacity validation into its own domain function.

I also encountered a Vitest error caused by an empty capacity test file and added dedicated tests for valid inputs, invalid inputs and boundary conditions.

[Add the final checks you personally completed and the results of running the tests.]

## Known Limitations

- There is no authentication or role-based access control. Anyone who can access the application can open the operations pages. This must be addressed before production use.
- The customer tracking portal does not rate-limit repeated lookup attempts.
- There is no undo functionality for incorrect order transitions.
- Missing hold reasons cannot currently be edited without releasing and placing the order on hold again.
- The prioritisation algorithm assumes each remaining workflow step takes one working day.
- Public holidays are not included in deadline calculations.
- Custom capacity is stored in URL parameters rather than saved as an employee preference.
- Customer status messages use predefined templates and do not automatically send emails or WhatsApp messages.
- Clipboard functionality depends on browser support and permissions.
- The initial installation reported four high-severity dependency warnings associated with Prisma's command-line dependencies. These require further review before production deployment.

## Future Improvements

- Staff authentication and role-based access control.
- Rate limiting for customer tracking requests.
- Configurable public holidays and service-specific processing times.
- Separate internal hold reasons and customer-facing action messages.
- More accurate prioritisation based on historical stage durations and external dependencies.
- Persistent daily capacity preferences.
- Editable customer message templates.
- Customer notifications with explicit employee approval.
- Improved audit and correction workflows.

## Development Time

- Initial application: [Enter actual time]
- Understanding and reviewing the codebase: [Enter actual time]
- Custom capacity feature: [Enter actual time]
- Customer status update feature: [Enter actual time]
- Testing, debugging and documentation: [Enter actual time]

Total development time: [Enter actual total time]

---

<<<<<<< HEAD
DocLane — Technical Assessment
=======
DocLane— Technical Assessment
>>>>>>> 90c9675 (final changes)
