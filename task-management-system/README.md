# Task Management System – Node.js & MongoDB

A REST API for managing tasks, built with Node.js, Express.js, MongoDB and Mongoose as Milestone Project 3.

- **Live API URL:** `https://your-app-name.onrender.com` (placeholder, update after deployment)
- **GitHub repository:** `https://github.com/your-username/task-management-system` (placeholder)

## Objectives
- Build a REST API with Express.
- Store data in MongoDB Atlas using Mongoose.
- Perform CRUD operations.
- Validate input and handle errors with proper status codes.

## Features
- Create, view, update and delete tasks
- Filter by status and priority
- Search by title (not case sensitive)
- Sort by creation date or due date
- Task statistics
- Input validation and central error handling

## Technologies
Node.js, Express.js 5, MongoDB Atlas, Mongoose 9, dotenv, Nodemon, Postman, Git and GitHub

## Folder structure
```
task-management-system/
├── config/db.js
├── controllers/taskController.js
├── middleware/errorMiddleware.js
├── middleware/validationMiddleware.js
├── models/taskModel.js
├── routes/taskRoutes.js
├── postman/task-management.postman_collection.json
├── docs/VIVA_GUIDE.md
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## Installation
You need Node.js 20.19 or newer (`node -v` to check).

```bash
npm install
```

## MongoDB Atlas setup
1. Create a free account at https://www.mongodb.com/atlas
2. Create a **free** cluster.
3. Under **Database Access**, add a database user with a username and password.
4. Under **Network Access**, add your current IP address.
5. On your cluster, choose **Connect → Drivers** and copy the connection string.
6. Replace `<db_password>` with your password and add the database name `taskdb` before the `?`:

```
mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/taskdb?retryWrites=true&w=majority
```

If the password contains characters such as `@`, `#` or `/`, either URL-encode them or choose a password with only letters and numbers.

## Environment variables
Open `.env` (copy `.env.example` if it is missing):

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Replace the placeholder with your connection string. `.env` is listed in `.gitignore`, so never commit it.

## Run the project
```bash
npm run dev     # restarts automatically on changes
npm start       # normal start
```

Expected output:
```
MongoDB connected: taskdb database
Server running on http://localhost:5000
```

## API endpoints

| Method | Endpoint | Description | Success |
|---|---|---|---|
| GET | `/` | Server status | 200 |
| POST | `/api/tasks` | Create a task | 201 |
| GET | `/api/tasks` | Get all tasks | 200 |
| GET | `/api/tasks/stats` | Task counts | 200 |
| GET | `/api/tasks/:id` | Get one task | 200 |
| PATCH | `/api/tasks/:id` | Update a task | 200 |
| DELETE | `/api/tasks/:id` | Delete a task | 200 |

Query parameters for `GET /api/tasks` (they can be combined):

| Parameter | Values |
|---|---|
| `status` | `Pending`, `In Progress`, `Completed` |
| `priority` | `Low`, `Medium`, `High` |
| `search` | any text in the title |
| `sort` | `latest` (default), `oldest`, `dueDate` |

### Task fields

| Field | Type | Rules |
|---|---|---|
| `title` | String | Required, not blank |
| `description` | String | Optional |
| `status` | String | Default `Pending` |
| `priority` | String | Default `Medium` |
| `dueDate` | Date | Optional, `YYYY-MM-DD`; send `null` to remove |
| `createdAt`, `updatedAt` | Date | Set automatically |

## Sample requests and responses
IDs and timestamps will be different on your machine.

**Server status:** `GET /`
```json
{ "success": true, "message": "Task Management API is running" }
```

**Create:** `POST /api/tasks` (201)
```json
{
  "title": "Complete Node.js Assignment",
  "description": "Build a REST API using Express",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-10"
}
```
Response:
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "title": "Complete Node.js Assignment",
    "description": "Build a REST API using Express",
    "status": "Pending",
    "priority": "High",
    "dueDate": "2026-12-10T00:00:00.000Z",
    "_id": "6769a1f2c4b5d8e9f0a1b2c3",
    "createdAt": "2026-12-22T06:30:00.000Z",
    "updatedAt": "2026-12-22T06:30:00.000Z",
    "__v": 0
  }
}
```

**Get all, filter, search, sort:** for example `GET /api/tasks?status=Pending&priority=High`, `?search=assignment`, `?sort=dueDate`
```json
{ "success": true, "count": 1, "data": [ { "_id": "6769a1f2c4b5d8e9f0a1b2c3", "title": "Complete Node.js Assignment" } ] }
```
Each item in `data` contains all the task fields; they are shortened here.

**Get one:** `GET /api/tasks/:id`
```json
{ "success": true, "data": { "_id": "6769a1f2c4b5d8e9f0a1b2c3", "title": "Complete Node.js Assignment" } }
```

**Update:** `PATCH /api/tasks/:id` with `{ "status": "Completed" }`
```json
{ "success": true, "message": "Task updated successfully", "data": { "_id": "6769a1f2c4b5d8e9f0a1b2c3", "status": "Completed" } }
```

**Delete:** `DELETE /api/tasks/:id`
```json
{ "success": true, "message": "Task deleted successfully", "data": { "_id": "6769a1f2c4b5d8e9f0a1b2c3" } }
```

**Statistics:** `GET /api/tasks/stats`
```json
{ "success": true, "data": { "total": 3, "pending": 2, "inProgress": 0, "completed": 1 } }
```

**Errors**

| Case | Status | Response |
|---|---|---|
| `GET /api/tasks/123` | 400 | `{ "success": false, "message": "Invalid task ID" }` |
| ID that does not exist | 404 | `{ "success": false, "message": "Task not found" }` |
| Create without a title | 400 | `{ "success": false, "message": "Title is required" }` |
| `"status": "Done"` | 400 | `{ "success": false, "message": "Status must be one of: Pending, In Progress, Completed" }` |

## Testing with Postman
1. Start the server with `npm run dev`.
2. In Postman, click **Import** and select `postman/task-management.postman_collection.json`.
3. The `baseUrl` collection variable is `http://localhost:5000`. Change it to test the deployed API.
4. Send **Create task** first. It saves the new ID in `taskId` for the other requests.
5. Send the requests in order, or use **Run collection** to run them all.

To type a request by hand, choose the method, enter the URL, and for POST and PATCH select **Body → raw → JSON**.

## Deployment (Render and MongoDB Atlas)

**1. Push to GitHub.** Create an empty repository named `task-management-system`, then:
```bash
git remote add origin https://github.com/your-username/task-management-system.git
git branch -M main
git push -u origin main
```
(See `docs/VIVA_GUIDE.md` for the commit plan.)

**2. Allow Render to reach Atlas.** Under **Network Access**, add `0.0.0.0/0`. This allows connections from any address, so use a strong database password.

**3. Create the service.** On https://render.com choose **New → Web Service**, connect your GitHub repository and set:

| Setting | Value |
|---|---|
| Runtime | Node |
| Branch | `main` |
| Build Command | `npm install` |
| Start Command | `npm start` |

**4. Add the environment variable** `MONGO_URI` with your connection string. Do not set `PORT`; Render provides it.

**5. Verify.** Open your Render URL; you should see the status message. Then set `baseUrl` in Postman to that URL and run the collection. A free service sleeps when idle, so the first request can be slow.

## Troubleshooting
| Message | Fix |
|---|---|
| `MONGO_URI is not set` | Edit `.env` and save it |
| `bad auth` | Check the database username and password |
| `Could not connect to any servers` | Add your IP address under Network Access |
| `querySrv ECONNREFUSED` | Your network's DNS may be blocking Atlas; try another network or DNS server |
| `EADDRINUSE` | Change `PORT` in `.env` and `baseUrl` in Postman |

## Future improvements
Pagination and listing overdue tasks.

## AI usage disclosure
AI tools were used for guidance, code suggestions and debugging while building this project. I reviewed and tested the code and learned how the implementation works.
#   t a s k - m a n a g e m e n t  
 