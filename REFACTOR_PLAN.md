# Topic Manager - Refactoring Specification

## 1. Project Overview

**Goal**: Refactor the Topic Manager from Flask (in-memory) to FastAPI + React with PostgreSQL persistence.

### Technology Changes

| Layer | Old Stack | New Stack |
|-------|----------|-----------|
| Backend | Flask (Python) | FastAPI (Python) |
| Frontend | Jinja2 Templates | React + Tailwind CSS |
| Database | In-memory lists | PostgreSQL |
| Admin UI | None | pgAdmin (port 5050) |
| ORM | None | SQLAlchemy |
| Validation | None | Pydantic |

---

## 2. Project Directory Structure

```
topic-manager-web/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── config.py            # Environment/configuration
│   │   ├── database.py          # Database connection
│   │   ├── models/              # SQLAlchemy models
│   │   │   ├── __init__.py
│   │   │   ├── major_topic.py
│   │   │   ├── topic.py
│   │   │   └── resource.py
│   │   ├── schemas/             # Pydantic schemas
│   │   │   ├── __init__.py
│   │   │   ├── major_topic.py
│   │   │   ├── topic.py
│   │   │   └── resource.py
│   │   ├── services/            # Business logic (returns objects)
│   │   │   ├── __init__.py
│   │   │   ├── major_topic_service.py
│   │   │   ├── topic_service.py
│   │   │   └── resource_service.py
│   │   └── controllers/         # Routers (returns Response)
│   │       ├── __init__.py
│   │       ├── major_topic_controller.py
│   │       ├── topic_controller.py
│   │       └── resource_controller.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/              # Reusable UI components (following front.md)
│   │   │   │   ├── card.tsx
│   │   │   │   ├── button.tsx
│   │   │   │   ├── input.tsx
│   │   │   │   ├── select.tsx
│   │   │   │   ├── badge.tsx
│   │   │   │   └── ...
│   │   │   ├── Layout.tsx       # Sidebar layout (from front.md)
│   │   │   └── ...
│   │   ├── pages/
│   │   │   ├── TopicsPage.tsx
│   │   │   ├── MajorTopicsPage.tsx
│   │   │   └── TopicDetailPage.tsx
│   │   ├── lib/
│   │   │   ├── utils.ts
│   │   │   └── api.ts           # API client
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── Dockerfile
├── docker-compose-local.yml
├── startup.sh
├── PROJECT.md
└── front.md
```

---

## 3. Backend Architecture

### 3.1 Models (SQLAlchemy)

```python
# models/major_topic.py
class MajorTopic(Base):
    __tablename__ = "major_topics"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    topics = relationship("Topic", back_populates="major_topic")
```

```python
# models/topic.py
class Topic(Base):
    __tablename__ = "topics"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    difficulty = Column(String(50))  # Easy/Medium/Hard
    major_topic_id = Column(UUID(as_uuid=True), ForeignKey("major_topics.id"), nullable=True)
    major_topic = relationship("MajorTopic", back_populates="topics")
    resources = relationship("Resource", back_populates="topic")
```

```python
# models/resource.py
class Resource(Base):
    __tablename__ = "resources"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    topic_id = Column(UUID(as_uuid=True), ForeignKey("topics.id"), nullable=False)
    type = Column(String(50))  # video/audio/pdf/link/youtube/code/image
    description = Column(String(500))
    path_or_url = Column(String(500))
    original_filename = Column(String(255), nullable=True)
    youtube_video_id = Column(String(100), nullable=True)
    thumbnail_path = Column(String(255), nullable=True)
    topic = relationship("Topic", back_populates="resources")
```

### 3.2 Schemas (Pydantic)

```python
# schemas/major_topic.py
class MajorTopicBase(BaseModel):
    name: str

class MajorTopicCreate(MajorTopicBase):
    pass

class MajorTopicResponse(MajorTopicBase):
    id: UUID
    created_at: datetime
    class Config:
        from_attributes = True
```

```python
# schemas/topic.py
class TopicBase(BaseModel):
    name: str
    difficulty: str | None = None
    major_id: UUID | None = None

class TopicCreate(TopicBase):
    pass

class TopicResponse(TopicBase):
    id: UUID
    major_name: str | None = None
    class Config:
        from_attributes = True
```

```python
# schemas/resource.py
class ResourceBase(BaseModel):
    topic_id: UUID
    type: str
    description: str
    path_or_url: str
    original_filename: str | None = None
    youtube_video_id: str | None = None
    thumbnail_path: str | None = None

class ResourceCreate(ResourceBase):
    pass

class ResourceResponse(ResourceBase):
    id: UUID
    class Config:
        from_attributes = True
```

### 3.3 Services (Business Logic)

```python
# services/topic_service.py
class TopicService:
    def get_all(self, major_id: UUID | None = None, difficulty: str | None = None) -> list[Topic]:
        query = db.query(Topic)
        if major_id:
            query = query.filter(Topic.major_topic_id == major_id)
        if difficulty:
            query = query.filter(Topic.difficulty == difficulty)
        return query.all()

    def create(self, topic_data: TopicCreate) -> Topic:
        topic = Topic(**topic_data.model_dump())
        db.add(topic)
        db.commit()
        db.refresh(topic)
        return topic

    def delete(self, topic_id: UUID) -> bool:
        # ... implementation
        pass
```

### 3.4 Controllers (Routers)

```python
# controllers/topic_controller.py
@router.get("/", response_model=list[TopicResponse])
def get_topics(
    major_id: UUID | None = None,
    difficulty: str | None = None
):
    return topic_service.get_all(major_id, difficulty)

@router.post("/", response_model=TopicResponse)
def create_topic(topic_data: TopicCreate):
    return topic_service.create(topic_data)

@router.delete("/{topic_id}")
def delete_topic(topic_id: UUID):
    topic_service.delete(topic_id)
    return {"message": "Topic deleted successfully"}
```

### 3.5 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/major-topics` | List all major topics |
| POST | `/api/major-topics` | Create major topic |
| DELETE | `/api/major-topics/{id}` | Delete major topic |
| GET | `/api/topics` | List topics (with filters) |
| POST | `/api/topics` | Create topic |
| GET | `/api/topics/{id}` | Get topic details |
| DELETE | `/api/topics/{id}` | Delete topic |
| GET | `/api/topics/{id}/resources` | List resources for topic |
| POST | `/api/topics/{id}/resources` | Add resource to topic |
| DELETE | `/api/resources/{id}` | Delete resource |
| POST | `/api/uploads` | Upload file |

---

## 4. Frontend Architecture

### 4.1 Following front.md Design

- **UI Components**: Card, Button, Input, Select, Badge, Separator, Tabs, Dialog (from front.md)
- **Icons**: lucide-react
- **Styling**: Tailwind CSS with CSS variables from front.md
- **Animation**: Framer Motion for transitions
- **Theme**: Dark/Light toggle with localStorage persistence
- **Layout**: Sidebar layout pattern from front.md

### 4.2 Pages

1. **TopicsPage** (`/`)
   - Add new topic form
   - Filter by major topic and difficulty
   - Table view of all topics with actions

2. **MajorTopicsPage** (`/major-topics`)
   - Add new major topic form
   - Table of all major topics with delete

3. **TopicDetailPage** (`/topics/{id}`)
   - Topic header with difficulty badge
   - Add resource form (dynamic based on type)
   - Resource grid with cards

### 4.3 API Client

```typescript
// lib/api.ts
const API_BASE = 'http://localhost:1000/api';

export const api = {
  topics: {
    getAll: (params?: { major_id?: string; difficulty?: string }) =>
      axios.get(`${API_BASE}/topics`, { params }),
    create: (data: TopicCreate) => axios.post(`${API_BASE}/topics`, data),
    delete: (id: string) => axios.delete(`${API_BASE}/topics/${id}`),
  },
  // ... similar for major-topics and resources
};
```

---

## 5. Docker Compose Configuration

### 5.1 Services

| Service | Port | Description |
|---------|------|-------------|
| backend | 1000 | FastAPI application |
| frontend | 1001 | Vite React app |
| postgres | 5432 | PostgreSQL database |
| pgadmin | 5050 | pgAdmin web interface |

### 5.2 docker-compose-local.yml

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: topic_manager
      POSTGRES_PASSWORD: topic_manager
      POSTGRES_DB: topic_manager
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  pgadmin:
    image: dpage/pgadmin4
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@topicmanager.com
      PGADMIN_DEFAULT_PASSWORD: admin123
    ports:
      - "5050:80"
    depends_on:
      - postgres

  backend:
    build: ./backend
    ports:
      - "1000:1000"
    depends_on:
      - postgres
    volumes:
      - ./backend:/app
      - uploads:/app/uploads

  frontend:
    build: ./frontend
    ports:
      - "1001:1001"
    volumes:
      - ./frontend:/app
      - /app/node_modules

volumes:
  postgres_data:
  uploads:
```

### 5.3 startup.sh

```bash
#!/bin/bash
echo "========================================="
echo "  Topic Manager - Starting Services"
echo "========================================="

# Start all services
docker-compose -f docker-compose-local.yml up -d

echo ""
echo "========================================="
echo "  All Services Started Successfully!"
echo "========================================="
echo ""
echo "  Backend API:    http://localhost:1000"
echo "  Frontend UI:   http://localhost:1001"
echo "  pgAdmin:       http://localhost:5050"
echo "  Postgres:      localhost:5432"
echo ""
echo "  Credentials:"
echo "    pgAdmin: admin@topicmanager.com / admin123"
echo "    Postgres: topic_manager / topic_manager"
echo ""
echo "========================================="
```

---

## 6. Data Migration

### 6.1 Initial Data (from app.py)

**Major Topics:**
1. Artificial Intelligence (AI)
2. Object-Oriented Programming (OOP)
3. LangGraph & LLM
4. Career & Resumes

**Topics:**
1. AI Fundamentals (Medium, major_ai)
2. Python OOP (Hard, major_oop)
3. LangGraph Framework (Hard, major_langgraph)
4. LLM Concepts (Medium, major_langgraph)
5. My Resumes (Easy, major_career)

**Resources:** All existing video/audio/pdf/link resources will be inserted with proper foreign keys.

### 6.2 Migration Script

A migration script (`backend/migrations/seed_data.py`) will populate the database with the initial data on first startup.

---

## 7. Port Configuration

| Service | Port | URL |
|---------|------|-----|
| Backend API | 1000 | http://localhost:1000 |
| FastAPI Docs | 1000 | http://localhost:1000/docs |
| Frontend | 1001 | http://localhost:1001 |
| PostgreSQL | 5432 | localhost:5432 |
| pgAdmin | 5050 | http://localhost:5050 |

---

## 8. Feature Parity Checklist

| Feature | Old | New |
|---------|-----|-----|
| View all topics | ✓ | ✓ |
| Add topic | ✓ | ✓ |
| Delete topic | ✓ | ✓ |
| Filter by major topic | ✓ | ✓ |
| Filter by difficulty | ✓ | ✓ |
| Manage major topics | ✓ | ✓ |
| Delete major topic | ✓ | ✓ |
| View topic resources | ✓ | ✓ |
| Add resource | ✓ | ✓ |
| Delete resource | ✓ | ✓ |
| Upload files | ✓ | ✓ |
| Dark/Light theme | ✓ | ✓ |
| Flash messages | ✓ | ✓ (via toast) |
| YouTube embeds | ✓ | ✓ |
| Link previews | ✓ | ✓ |
| PDF thumbnails | ✓ | ✓ |
| Audio playback | ✓ | ✓ |
| Video playback | ✓ | ✓ |

---

## 9. Implementation Order

1. **Setup**: Create project structure, Docker configs
2. **Backend Models**: SQLAlchemy models, database setup
3. **Backend Schemas**: Pydantic schemas
4. **Backend Services**: Business logic layer
5. **Backend Controllers**: API routes
6. **Migration Script**: Seed initial data
7. **Frontend Setup**: Vite + React + Tailwind
8. **Frontend UI Components**: Build from front.md spec
9. **Frontend Pages**: Topics, MajorTopics, TopicDetail
10. **Integration**: Connect frontend to backend API
11. **Testing**: Full feature parity verification
