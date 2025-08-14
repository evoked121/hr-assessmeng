# Task Management System

A modern, real-time task management application built with Next.js, TypeScript, Prisma, and WebSocket for seamless collaboration and project organization.

## Features

- **Project Management**: Create and organize projects with detailed descriptions
- **Task Management**: Add, edit, and track tasks with different statuses (todo, in-progress, done)
- **Priority System**: Set task priorities (low, medium, high, urgent)
- **Gantt Chart View**: Interactive Gantt chart visualization with drag-and-drop functionality to modify task dates and status
- **Kanban Board**: Drag-and-drop task cards between different status columns (todo, in-progress, done)
- **Real-time Updates**: Live synchronization across all connected clients using WebSocket
- **Assignment System**: Assign tasks to team members
- **Comments System**: Add comments to tasks for better collaboration


## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Backend**: Next.js API Routes, Custom WebSocket Server
- **Database**: SQLite with Prisma ORM
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide React
- **Real-time**: WebSocket (ws)
- **Validation**: Zod

## Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (version 18 or higher)
- npm or yarn package manager

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd task-management
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Configure environment variables**
   
   Create a `.env` file in the root directory with the following variables:
   ```env
   DATABASE_URL="file:./dev.db"
   ```

## Running the Application

### Development Mode

To start the development server with WebSocket support:

```bash
npm run dev
```

This will start:
- Next.js development server on `http://localhost:3000`
- WebSocket server on `ws://localhost:3001`

### Alternative Development Mode (Next.js only)

If you only want to run the Next.js development server without WebSocket:

```bash
npm run dev:next
```

### Production Mode

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Start the production server**
   ```bash
   npm start
   ```

## Project Structure

```
task-management/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
├── hooks/                 # Custom React hooks
├── lib/                   # Utility libraries
├── prisma/               # Database schema and migrations
├── types/                # TypeScript type definitions
├── server.js             # Custom WebSocket server
└── package.json          # Dependencies and scripts
```


## Database Schema

The application uses the following main entities:

- **Projects**: Container for organizing tasks
- **Tasks**: Individual work items with status, priority, and assignments
- **Comments**: Discussion threads attached to tasks

