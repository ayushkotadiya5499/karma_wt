export const MCP_CONFIG = {
  postgres: {
    command: 'npx',
    args: [
      '-y',
      '@modelcontextprotocol/server-postgres',
      'postgresql://topic_manager:topic_manager@postgres:5432/topic_manager'
    ]
  }
}

// Database schema for reference
export const DATABASE_SCHEMA = {
  major_topics: {
    id: 'uuid',
    name: 'varchar(255)',
    created_at: 'timestamp'
  },
  topics: {
    id: 'uuid',
    name: 'varchar(255)',
    difficulty: 'varchar(50)',
    major_id: 'uuid (FK)',
    created_at: 'timestamp'
  },
  resources: {
    id: 'uuid',
    topic_id: 'uuid (FK)',
    type: 'varchar(50)',
    description: 'text',
    path_or_url: 'text',
    original_filename: 'varchar(255)',
    youtube_video_id: 'varchar(100)',
    created_at: 'timestamp'
  }
}