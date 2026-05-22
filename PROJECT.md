# Topic Manager Web Application

## Project Overview

**Topic Manager** is a personal knowledge management web application built with Flask. It allows you to organize educational topics and learning resources (videos, audio, PDFs, links, code files) in a hierarchical structure, tagged by difficulty level and categorized under major topics.

## Project Structure

```
topic-manager-web/
├── app.py                      # Main Flask application (backend logic)
├── templates/
│   ├── base.html              # Base HTML template with navbar & theme toggle
│   ├── index.html             # Homepage: list topics, add new topics, filter
│   ├── major_topics.html      # Manage major topic categories
│   └── topic_details.html     # Topic detail page: view/add resources
├── static/
│   └── style.css              # All styles (light/dark theme, cards, tables, grids)
├── uploads/                   # Directory for uploaded files (videos, audio, PDFs)
│   └── thumbnails/            # Auto-generated thumbnails for PDFs
└── web_topics_backup/         # Source folder containing original backup files
```

## Data Model

### Hierarchy
```
Major Topics (e.g., "Artificial Intelligence (AI)")
    └── Topics (e.g., "AI Fundamentals")
            └── Resources (e.g., videos, audio, PDFs, links, code files)
```

### Entities

| Entity | Fields | Description |
|--------|--------|-------------|
| **MajorTopic** | `id`, `name` | Top-level category (e.g., "AI", "OOP", "LangGraph") |
| **Topic** | `id`, `name`, `difficulty`, `major_id`, `major_name` | Learning topic with difficulty (Easy/Medium/Hard) |
| **Resource** | `id`, `topic_id`, `type`, `description`, `path_or_url`, `original_filename`, `youtube_video_id`, `thumbnail_path` | Individual learning material |

### Resource Types
- `video` - Uploaded video files (mp4)
- `audio` - Audio files (m4a, mp3)
- `pdf` - PDF documents
- `image` - Image files
- `link` - External website links (with microlink.io preview)
- `youtube` - YouTube video embeds
- `code` - Code/source files

## Features

### Core Functionality
- **Add/View/Delete Topics** with name, difficulty, and major topic assignment
- **Add/View/Delete Major Topics** for high-level categorization
- **Add/View/Delete Resources** under each topic (7 types supported)
- **Filter Topics** by major topic and/or difficulty level
- **Dark/Light Theme Toggle** with localStorage persistence

### Resource Management
- File upload to `/uploads` directory with UUID filenames
- YouTube URL parsing to extract video ID for embeds
- External link preview via microlink.io API
- PDF thumbnail generation
- Native HTML5 video/audio player support

### UI/UX
- Responsive card-based layout
- Color-coded difficulty tags (Easy=green, Medium=yellow, Hard=red)
- Hover animations on resource cards
- Flash messages for CRUD operations
- Inline confirm dialogs for deletions

## Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/` | GET/POST | Homepage - list topics with filters, add new topics |
| `/topics` | GET/POST | Manage major topics |
| `/topic/<topic_id>` | GET/POST | Topic details - list resources, add new resource |
| `/delete_topic/<topic_id>` | POST | Delete topic and its resources |
| `/delete_major_topic/<major_id>` | POST | Delete major topic (orphans child topics) |
| `/delete_resource/<resource_id>` | POST | Delete a resource |
| `/uploads/<path:filename>` | GET | Serve uploaded files |

## Technology Stack

- **Backend**: Flask (Python)
- **Templates**: Jinja2
- **Styling**: Custom CSS with CSS variables (no framework)
- **Data Storage**: In-memory Python lists (no database)
- **File Handling**: Werkzeug secure_filename + UUID naming
- **Theme**: LocalStorage + vanilla JS toggle

## Current Limitations (Improvement Opportunities)

1. **No Database** - All data is in-memory and lost on restart
2. **No Authentication** - No user login/access control
3. **No Search** - Only filtering by major/difficulty
4. **No Edit** - Topics, major topics, and resources cannot be edited
5. **No Pagination** - All items loaded at once
6. **No Tags** - Only major topic + difficulty categorization
7. **Limited PDF Handling** - Thumbnails require manual generation
8. **No Progress Tracking** - No notion of completion/status

## Design Patterns

- **In-memory storage** with global lists (`topics`, `major_topics`, `resources`)
- **Context processor** for `get_row_color_class` utility across templates
- **Dynamic form visibility** via JavaScript (`toggleResourceInputs`)
- **UUID-based naming** for uploaded files to prevent collisions
