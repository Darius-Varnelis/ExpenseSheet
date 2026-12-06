# DB Expense Sheet

<p align="center"><img src="./client/public/icon.png" alt="Project icon" width="200" /></p>

<p align="center">Project icon</p>

## Description

DB Expense Sheet is a custom built expense tracking tool, created with efficiency, modernity and simplicity as a focus. Check out the live page here: [https://expense-sheet-blond.vercel.app/sheets/11](https://expense-sheet-blond.vercel.app/sheets/11)!

### Features

- Logging expenses
<p align="left"><img src="./client/public/Creating.png" alt="Project icon" width="600" /></p>

- Inline expense editing

<p align="left"><img src="./client/public/InlineEditing.png" alt="Project icon" width="600" /></p>

- Easy organization with custom color-coded categories

<p align="left"><img src="./client/public/Categories.png" alt="Project icon" width="600" /></p>

- Filtering, pagination, search and sort support.

<p align="left"><img src="./client/public/Filters.png" alt="Project icon" width="600" /></p>
## Tech Stack

### Frontend

This project uses modern website creation tools such as React, TypeScript, Vite, Tailwind CSS and React Router for rendering and organizing the user interface. 

### Backend

The backend of this project is managed using Node.js and Express 5. Zod is used as well for input verification.

### Database and ORM

All user records are stored using PostgreSQL on Neon and Prisma 7.

### Authentication

Users are identified via Auth.js (`@auth/express` and `@auth/prisma-adapter`) with Google OAuth.

## Prerequisites and installation

### Prerequisites

Node.js, npm, a PostgreSQL database and Google OAuth credentials are required to use this project.

### Install steps

1. Clone the repo and enter the folder: `git clone https://github.com/Darius-Varnelis/ExpenseSheet`, then `cd ExpenseSheet`;
2. Install root dependencies: `npm install`;
3. Install client dependencies: `npm --prefix client install`;
4. Install server dependencies: `npm --prefix server install`;
5. Generate the Prisma client: `npx --prefix server prisma generate`.

## Environment variables

An example environment file `.env.example` is saved in the project root. Copy it to `server/.env` and fill out the variables.

## Database setup

To get the server set up in your system run `npx prisma migrate dev` in `server/`. Use the seed script `npx prisma db seed` to fill out the database with example data.

## Running the app

To get the app running on your machine, run `npm run dev` from the root. This will start both the client on `http://localhost:5173` and the server on `http://localhost:3000`.

## API Endpoints

| Method   | Endpoint                          | Description                                                                                                                                                           | Auth |
| -------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| GET/POST | `/auth/*`                         | Auth.js routes for sign in, sign out, etc.                                                                                                                            | -    |
| GET      | `/api/sheets`                     | Returns all sheets owned by the user                                                                                                                                  | Yes  |
| GET      | `/api/sheets/:id`                 | Get a single sheet by ID (with owner, categories, and guests)                                                                                                         | Yes  |
| GET      | `/api/sheets/:sheetId/expenses`   | Returns all expenses (with owner, category, spent at date, description and amount) matching `page`, `limit`, `categoryId`, `search`, `sortBy`, `sortOrder` parameters | Yes  |
| GET      | `/api/sheets/:sheetId/categories` | Returns all categories (with name and color)                                                                                                                          | Yes  |
| POST     | `/api/sheets`                     | Creates a new sheet                                                                                                                                                   | Yes  |
| POST     | `/api/sheets/:sheetId/expenses`   | Creates a new expense                                                                                                                                                 | Yes  |
| POST     | `/api/sheets/:sheetId/categories` | Creates a new category                                                                                                                                                | Yes  |
| PUT      | `/api/sheets/:id`                 | Update a sheet's details                                                                                                                                              | Yes  |
| PUT      | `/api/expenses/:id`               | Update an expense's details                                                                                                                                           | Yes  |
| PUT      | `/api/categories/:id`             | Update a category's details                                                                                                                                           | Yes  |
| DELETE   | `/api/sheets/:id`                 | Delete a sheet (cascades to expenses and categories)                                                                                                                  | Yes  |
| DELETE   | `/api/expenses/:id`               | Delete an expense                                                                                                                                                     | Yes  |
| DELETE   | `/api/categories/:id`             | Delete a category                                                                                                                                                     | Yes  |
