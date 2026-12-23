# Viva guide

## How a request flows
`server.js` → `routes` → validation middleware → controller → model → MongoDB → JSON response.
If anything fails, the error middleware sends the response.

## What each file does
| File | Purpose |
|---|---|
| `server.js` | Creates the Express app, adds middleware and routes, connects to the database, then starts listening |
| `config/db.js` | Connects Mongoose to MongoDB using `MONGO_URI` |
| `models/taskModel.js` | Schema: the fields of a task, their types, defaults and allowed values |
| `routes/taskRoutes.js` | Maps each URL and method to its functions |
| `controllers/taskController.js` | The logic for each endpoint |
| `middleware/validationMiddleware.js` | Checks the ID and request body before the database is used |
| `middleware/errorMiddleware.js` | Handles unknown routes and errors in one place |
| `.env` / `.env.example` | Private settings / a safe template to share |
| `.gitignore` | Keeps `node_modules` and `.env` out of Git |
| `package.json` | Project details, dependencies and scripts |

## Likely questions
**Why is there no try/catch in the controllers?**
Express 5 catches errors from `async` functions and passes them to the error handler.

**Why is `/stats` above `/:id`?**
Express matches routes in order. Otherwise `stats` would be read as a task ID.

**Why PATCH and not PUT?**
PATCH changes only the fields sent. PUT replaces the whole record.

**Why validate when the schema already does?**
The middleware rejects unknown fields, wrong types and empty updates with clear messages. The schema is a second safety layer.

**What does `runValidators: true` do?**
Applies schema rules during updates too.

**What does `returnDocument: 'after'` do?**
Returns the task as it is after the update.

**Why `escapeRegex`?**
So characters such as `(` in a search are treated as normal text.

**What does `timestamps: true` do?**
Adds `createdAt` and `updatedAt` automatically.

**What does `Promise.all` do in the statistics?**
Runs the four counts together instead of one after another.

## Git commit plan
Build the project in your own new folder, using this zip as a reference. Add one step, run it, understand it, then commit. Commit when you actually do the work; do not backdate.

1. `Initialize Node project and add .gitignore` (run `git init`; add `.gitignore` first)
2. `Set up Express server with status route`
3. `Add environment variable configuration`
4. `Connect to MongoDB with Mongoose`
5. `Add Task schema`
6. `Add create task endpoint`
7. `Add get all and get one task endpoints`
8. `Add update task endpoint`
9. `Add delete task endpoint`
10. `Add request validation`
11. `Add central error handling`
12. `Add filtering, search and sorting`
13. `Add task statistics endpoint`
14. `Add README and Postman collection`

At each step, add only the lines that step needs.

## Final checklist
The code for these is included. Tick each one after checking it yourself with your own database.

- [ ] Server starts and shows the MongoDB connected message
- [ ] `GET /` returns the status message
- [ ] Task model has all fields, defaults and timestamps
- [ ] Create, get all, get one, update and delete work
- [ ] Status and priority filters, search and all three sorts work together
- [ ] Statistics counts are correct
- [ ] Blank title, wrong status/priority, bad date, empty update and extra fields return 400
- [ ] Invalid ID returns 400 and missing task returns 404
- [ ] Data is still there after restarting the server
- [ ] `.env` is not on GitHub
- [ ] Deployed API works and README URLs are updated
- [ ] I can explain every file
