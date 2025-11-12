# Note App with PostgreSQL Backend

A simple note-taking web application with support for regular notes and todo lists, backed by PostgreSQL database.

## Features

- Create and edit text notes
- Create todo lists with checkboxes
- Editable datetime for each note
- Auto-save functionality
- Data persisted in PostgreSQL database
- Responsive design

## Prerequisites

Before running this application, you need to have:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **PostgreSQL database** (already configured with provided credentials)

## Installation

1. Install Node.js dependencies:
```bash
npm install
```

## Configuration

The database connection is already configured in the `.env` file with the following details:
- Host: dpg-d4a7mlvpm1nc73cmud8g-a.oregon-postgres.render.com
- Port: 5432
- Database: note_app_e218
- Username: note_app_e218_user

## Running the Application

1. Start the server:
```bash
npm start
```

2. Open your browser and navigate to:
```
http://localhost:3000
```

The server will automatically create the necessary database table on first run.

## Usage

### Creating Notes
- Click **"+ New Note"** to create a text note
- Click **"+ New Todo"** to create a todo list

### Editing DateTime
- Click on the datetime field in any note to edit when the note/task is due

### Todo Lists
- Check/uncheck items to mark as completed
- Click **"+ Add Item"** to add more todo items
- Click the **×** button to remove individual items

### Deleting Notes
- Click the **"Delete"** button on any note to remove it

## API Endpoints

The backend provides the following REST API endpoints:

- `GET /api/notes` - Get all notes
- `GET /api/notes/:id` - Get a specific note
- `POST /api/notes` - Create a new note
- `PUT /api/notes/:id` - Update a note
- `DELETE /api/notes/:id` - Delete a note
- `GET /api/health` - Health check

## Database Schema

```sql
CREATE TABLE notes (
    id BIGINT PRIMARY KEY,
    type VARCHAR(10) NOT NULL DEFAULT 'note',
    content TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
)
```

## File Structure

```
note/
├── index.html          # Frontend HTML
├── styles.css          # Styling
├── app.js              # Frontend JavaScript
├── server.js           # Backend Express server
├── package.json        # Node.js dependencies
├── .env                # Environment variables (database config)
├── .gitignore          # Git ignore file
└── README.md           # This file
```

## Technologies Used

- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Backend**: Node.js, Express
- **Database**: PostgreSQL
- **Dependencies**:
  - express - Web framework
  - pg - PostgreSQL client
  - cors - Cross-origin resource sharing
  - dotenv - Environment variable management

## Notes

- All changes are automatically saved to the database
- The frontend communicates with the backend via REST API
- Data persists across browser sessions and different devices
