# PaperTrail order tracking

A small app for PaperTrail's operations team to see which orders are late, move them along and decide what to work on. Customers can check their own order without writing in.

Built with Next.js, TypeScript, Prisma and SQLite.

## Run it

You need Node 22.12 or newer. There is nothing else to set up.

```
npm install
npm test
npm run dev
```

`npm run dev` creates the database and loads the sample data the first time. Then open:

- http://localhost:3000 for the order list
- http://localhost:3000/today for the daily list (Part 2)
- http://localhost:3000/track for the customer page. Try `PT-1004` with `lucas.pereira@example.com`

`npm run db:reset` puts the sample data back.

To change "today", edit `TODAY` in [`src/config.ts`](src/config.ts). Set it to `null` to use the real date.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/config.ts` | Today's date, service targets, and the at-risk and daily list sizes |
| `src/domain/` | The rules, as plain functions with no database or web code |
| `src/server/` | The database, the import, and saving a move with its history |
| `src/app/` | Pages and API routes |
| `tests/` | Tests for the rules, and for the real API against a real database |

## Choices I made

**Dates**

- The day an order arrives never counts. An order received on a Saturday has Monday as day 1.
- **A hold does not stop the clock.** The customer is still waiting, and pausing would hide the orders most likely to be forgotten. The cost is that an order can go late because of a customer's delay. PT-1009 is late only because of this choice.
- A delivered order shows as Delivered, even if it arrived late, because the brief defines late as not delivered.
- When a hold ends, "since" becomes the day the order came back to its stage. The history keeps the earlier dates.

**Moving orders**

- The API takes an action (`advance`, `hold` or `release`), never a target stage, so nobody can ask it to skip a stage.
- Each request says which stage the caller expects. If two people click at once, one succeeds and the other is told to refresh, so the order can't move twice.
- Orders only go forward. The brief gives no rule for undoing a mistake, so there is no undo yet.

**Untidy data**

- PT-1003's email had capitals and a trailing space. Emails are tidied on import and when a customer types one.
- PT-1007 and PT-1008 look like the same order entered twice. They could also be two real orders, so the app flags them and leaves the decision to a person.
- PT-1009 is on hold with no reason. I kept it blank and flagged it. New holds must have a reason.
- PT-1007, PT-1008 and PT-1011 are needed before our own due date. The app flags this, but late and at risk still follow the brief's definition.
- Imported orders start with an empty history, because we don't know who made the earlier changes.

**What customers see**

- They see the service, the steps, what happens next and the target date. If the order is late, the page says so.
- They don't see hold reasons, staff names, the at-risk label or our data warnings. Hold reasons are notes between staff, so a paused order asks the customer to get in touch.
- A wrong email gets the same answer as an order that doesn't exist, so nobody can use the page to find out which references are real.

## Part 2: which 10 orders?

The **Today's 10** page ranks open orders by time to spare:

> working days until the deadline − steps left until delivery

The deadline is our due date, or the customer's own date if that is sooner. The orders with least time to spare come first, each with its reason and a suggested action.

**Why:** the due date alone misses how much work is left. An order due in two days that nobody has started needs her more than one due tomorrow that only needs sending. She can also check the sum in her head, so she can disagree with it.

**Where it picks badly:** a late order that is waiting on the issuing authority. She may only be able to chase it, but it takes a place every morning and can push out an order she could finish in five minutes.

**What I'd ask her first:**

- Which stages can you move yourself, and which are you waiting on someone else for?
- How long does each step really take? I count every step as one day.
- Is missing a customer's own date worse than missing our target?
- What did you pick yesterday, and why?

## The tool that was new to me

> **TODO:** name the tool, how you learned it, and one thing that confused you.

## How I used AI

I gave the brief to Claude Code. It wrote the code, the tests and the first draft of this README.

One thing it got wrong: its test for "an order on hold can't be advanced" still passed after that rule was deleted. A later check refused the move too, but told the user the order was "already delivered". The test only looked at the status code. It now checks the message as well.

> **TODO:** what you checked yourself, and anything you changed.

## What is unfinished

- **There is no login.** Anyone who can open the site can open the operations pages. This must be fixed before real use.
- The customer page doesn't limit repeated guesses.
- There is no undo for a wrong move, and no way to add the missing hold reason on PT-1009 without taking it off hold first.
- `npm install` reports 4 high-severity warnings. They come from packages used by Prisma's command-line tool. The fix npm suggests is a new major version of Prisma, so I left it.

**Next, I'd add** a separate hold message for customers. "Your passport scan is unreadable, please send a new one" would save an email each way.

> **TODO:** roughly how long you spent.
