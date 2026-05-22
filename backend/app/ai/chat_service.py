import httpx
from typing import Dict, Any, AsyncIterator
import json
from sqlalchemy import text
from app.database import engine


def execute_sql(query: str) -> str:
    """Execute a SQL query against the database and return JSON results."""
    try:
        with engine.connect() as conn:
            result = conn.execute(text(query))
            if result.returns_rows:
                rows = [dict(row._mapping) for row in result.fetchall()]
                return json.dumps(rows, default=str)
            else:
                conn.commit()
                return json.dumps([{"status": "Query executed successfully"}])
    except Exception as e:
        return json.dumps([{"error": f"Error executing query: {str(e)}"}])


class ChatService:
    def __init__(self, api_key: str, model_name: str = "llama-3.3-70b-versatile"):
        self.api_key = api_key
        self.model_name = model_name
        self.base_url = "https://api.groq.com/openai/v1"

        self.tools = [
            {
                "type": "function",
                "function": {
                    "name": "execute_sql",
                    "description": (
                        "Execute a PostgreSQL query against the database to fetch data about the user's knowledge hub. "
                        "The schema includes:\n"
                        "- major_topics (id, name, created_at)\n"
                        "- topics (id, name, difficulty, major_id, created_at)\n"
                        "- resources (id, topic_id, type, description, path_or_url, original_filename, youtube_video_id, thumbnail_path, created_at)\n"
                        "Always use SELECT statements. Return the data to the user."
                    ),
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "query": {
                                "type": "string",
                                "description": "The SQL query to execute.",
                            }
                        },
                        "required": ["query"],
                    },
                },
            }
        ]

    async def chat(self, message: str) -> Dict[str, Any]:
        """Non-streaming chat response using Groq REST API with SQL Tool Calling"""
        try:
            messages = [
                {
                    "role": "system",
                    "content": (
                        "You are TopicOS AI Assistant — a helpful, knowledgeable assistant "
                        "for a learning and knowledge management platform. "
                        "You help users with their topics, learning resources, and general questions. "
                        "You have access to a PostgreSQL database through the execute_sql tool. "
                        "When asked about the user's topics or resources, use the tool to query the database. "
                        "Be concise, helpful, and friendly."
                    ),
                },
                {"role": "user", "content": message},
            ]

            async with httpx.AsyncClient(timeout=60.0) as client:
                # First request to Groq API
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": self.model_name,
                        "messages": messages,
                        "tools": self.tools,
                        "tool_choice": "auto",
                        "temperature": 0.3,
                        "max_tokens": 2048,
                    },
                )

                if response.status_code != 200:
                    error_data = response.json()
                    error_msg = error_data.get("error", {}).get("message", response.text)
                    return {"response": "", "error": f"Groq API error: {error_msg}"}

                response_data = response.json()
                response_message = response_data["choices"][0]["message"]

                # If the model decided to call a tool
                if response_message.get("tool_calls"):
                    messages.append(response_message)
                    
                    for tool_call in response_message["tool_calls"]:
                        if tool_call["function"]["name"] == "execute_sql":
                            args = json.loads(tool_call["function"]["arguments"])
                            query = args.get("query")
                            
                            print(f"Executing SQL via Tool Call: {query}")
                            sql_result = execute_sql(query)
                            
                            messages.append({
                                "role": "tool",
                                "tool_call_id": tool_call["id"],
                                "name": "execute_sql",
                                "content": sql_result
                            })
                    
                    # Second request with tool outputs
                    second_response = await client.post(
                        f"{self.base_url}/chat/completions",
                        headers={
                            "Authorization": f"Bearer {self.api_key}",
                            "Content-Type": "application/json",
                        },
                        json={
                            "model": self.model_name,
                            "messages": messages,
                            "temperature": 0.3,
                            "max_tokens": 2048,
                        },
                    )

                    if second_response.status_code != 200:
                        error_data = second_response.json()
                        error_msg = error_data.get("error", {}).get("message", second_response.text)
                        return {"response": "", "error": f"Groq API error: {error_msg}"}

                    data = second_response.json()
                    content = data["choices"][0]["message"]["content"]
                    return {"response": content, "error": None}

                else:
                    # No tool calls, standard response
                    content = response_message.get("content", "")
                    return {"response": content, "error": None}

        except httpx.TimeoutException:
            return {"response": "", "error": "Request timed out. Please try again."}
        except Exception as e:
            return {"response": "", "error": str(e)}

    async def chat_stream(self, message: str) -> AsyncIterator[Dict[str, Any]]:
        """Streaming chat response using Groq REST API (Currently without tools for simplicity)"""
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                async with client.stream(
                    "POST",
                    f"{self.base_url}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": self.model_name,
                        "messages": [
                            {
                                "role": "system",
                                "content": (
                                    "You are TopicOS AI Assistant — a helpful, knowledgeable assistant "
                                    "for a learning and knowledge management platform."
                                ),
                            },
                            {"role": "user", "content": message},
                        ],
                        "temperature": 0.3,
                        "max_tokens": 2048,
                        "stream": True,
                    },
                ) as response:
                    if response.status_code != 200:
                        body = await response.aread()
                        yield {"chunk": "", "error": f"Groq API error: {body.decode()}"}
                        return

                    async for line in response.aiter_lines():
                        if line.startswith("data: "):
                            data_str = line[6:]
                            if data_str.strip() == "[DONE]":
                                break
                            try:
                                data = json.loads(data_str)
                                delta = data["choices"][0].get("delta", {})
                                content = delta.get("content", "")
                                if content:
                                    yield {"chunk": content, "error": None}
                            except json.JSONDecodeError:
                                continue

        except Exception as e:
            yield {"chunk": "", "error": str(e)}


def get_available_models() -> list:
    """Return available Groq models"""
    return [
        {
            "id": "llama-3.3-70b-versatile",
            "name": "Llama 3.3 70B Versatile",
            "description": "Most capable model for complex tasks"
        },
        {
            "id": "llama-3.1-8b-instant",
            "name": "Llama 3.1 8B Instant",
            "description": "Fast and efficient for simple tasks"
        },
    ]