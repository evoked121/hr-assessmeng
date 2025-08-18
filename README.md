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

## Architecture Overview

### Architecture Decisions

This task management system adopts a full-stack Next.js architecture with the following key considerations:

1. **Monolithic Application Architecture**: Chose Next.js full-stack framework with frontend and backend code in the same project, simplifying development and deployment workflows. This architecture is easier to maintain for small to medium-sized teams.

2. **Custom WebSocket Server**: Used native WebSocket API instead of Socket.io to reduce dependencies and project complexity while maintaining sufficient real-time communication capabilities.

3. **SQLite Database**: Selected SQLite for its simplicity and deployment convenience. For small to medium-scale applications, SQLite is perfectly adequate.

4. **Prisma ORM**: Used Prisma to manage database operations, providing type-safe database access and auto-generated client code.

### Synchronization Handling

The system implements real-time synchronization through the following mechanisms:

1. **WebSocket Connection Management**: Server maintains a client connection mapping table and project subscription table, allowing each client to subscribe to specific project updates.

2. **Broadcast Mechanism**: When data changes occur (creating, updating, deleting tasks), API routes broadcast update messages to relevant clients through the global WebSocket server instance.

3. **Client State Synchronization**: Frontend uses `useWebSocket` hook to handle WebSocket connections, receiving server-pushed updates and synchronizing to local state.

4. **Auto-reconnection**: Client implements automatic reconnection mechanism, attempting to reconnect after connection drops.

### Scalability Considerations

The current architecture supports scaling in the following aspects:

1. **Horizontal Scaling Limitations**: Due to in-memory WebSocket connection management, the current architecture doesn't support multi-instance deployment. For horizontal scaling, external storage like Redis would be needed to share connection state.

2. **Database Scaling**: SQLite is suitable for single-machine deployment. For higher concurrency requirements, migration to PostgreSQL or MySQL would be necessary.

3. **Feature Modularity**: Code is organized by functional modules (components, hooks, api), allowing new features to be added relatively independently.

4. **API Design**: RESTful API design enables frontend-backend separation, supporting future mobile or other client implementations.

### Technology Choice Trade-offs

1. **Next.js vs Pure React**: Chose Next.js for server-side rendering, API routes, and optimized build toolchain, but increases learning curve.

2. **WebSocket vs Server-Sent Events**: WebSocket supports bidirectional communication. While SSE might suffice for this application, WebSocket provides more possibilities for future feature expansion.

3. **Prisma vs Native SQL**: Prisma provides type safety and development efficiency but adds an abstraction layer. May be less flexible than native SQL for complex queries.

4. **Tailwind CSS vs CSS Modules**: Tailwind enables rapid style development but may lead to verbose HTML class names.

### Data Flow and Synchronization Strategy

1. **Data Flow**: User Action → React Component → API Call → Database Update → WebSocket Broadcast → Client State Update

2. **Optimistic Updates**: Currently no optimistic updates implemented; all operations wait for server response. This ensures data consistency but may impact user experience.

3. **Conflict Resolution**: Current implementation uses "last write wins" strategy without complex conflict resolution mechanisms.

4. **Caching Strategy**: No client-side caching implemented; data is refetched on every page refresh.



