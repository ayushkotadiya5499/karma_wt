import uuid
from app.database import SessionLocal, engine, Base
from app.models import MajorTopic, Topic, Resource
from app.models.major_topic import MajorTopic
from app.models.topic import Topic
from app.models.resource import Resource


def seed_data():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        if db.query(MajorTopic).count() > 0:
            print("Data already seeded, skipping...")
            return

        major_topics_data = [
            {"id": uuid.UUID("11111111-1111-1111-1111-111111111111"), "name": "Artificial Intelligence (AI)"},
            {"id": uuid.UUID("22222222-2222-2222-2222-222222222222"), "name": "Object-Oriented Programming (OOP)"},
            {"id": uuid.UUID("33333333-3333-3333-3333-333333333333"), "name": "LangGraph & LLM"},
            {"id": uuid.UUID("44444444-4444-4444-4444-444444444444"), "name": "Career & Resumes"},
        ]

        major_topics = {}
        for mt_data in major_topics_data:
            mt = MajorTopic(id=mt_data["id"], name=mt_data["name"])
            db.add(mt)
            major_topics[mt_data["id"]] = mt
        db.commit()

        topics_data = [
            {"id": uuid.UUID("aaaa1111-1111-1111-1111-111111111111"), "name": "AI Fundamentals", "difficulty": "Medium", "major_id": uuid.UUID("11111111-1111-1111-1111-111111111111")},
            {"id": uuid.UUID("aaaa2222-2222-2222-2222-222222222222"), "name": "Python OOP", "difficulty": "Hard", "major_id": uuid.UUID("22222222-2222-2222-2222-222222222222")},
            {"id": uuid.UUID("aaaa3333-3333-3333-3333-333333333333"), "name": "LangGraph Framework", "difficulty": "Hard", "major_id": uuid.UUID("33333333-3333-3333-3333-333333333333")},
            {"id": uuid.UUID("aaaa4444-4444-4444-4444-444444444444"), "name": "LLM Concepts", "difficulty": "Medium", "major_id": uuid.UUID("33333333-3333-3333-3333-333333333333")},
            {"id": uuid.UUID("aaaa5555-5555-5555-5555-555555555555"), "name": "My Resumes", "difficulty": "Easy", "major_id": uuid.UUID("44444444-4444-4444-4444-444444444444")},
        ]

        topics = {}
        for t_data in topics_data:
            t = Topic(
                id=t_data["id"],
                name=t_data["name"],
                difficulty=t_data["difficulty"],
                major_topic_id=t_data["major_id"],
            )
            db.add(t)
            topics[t_data["id"]] = t
        db.commit()

        resources_data = [
            {"topic_id": uuid.UUID("aaaa1111-1111-1111-1111-111111111111"), "type": "video", "description": "AI Introduction Video", "path_or_url": "AI.mp4", "original_filename": "AI.mp4"},
            {"topic_id": uuid.UUID("aaaa1111-1111-1111-1111-111111111111"), "type": "video", "description": "AI Deep Dive", "path_or_url": "AI__.mp4", "original_filename": "AI__.mp4"},
            {"topic_id": uuid.UUID("aaaa1111-1111-1111-1111-111111111111"), "type": "audio", "description": "AI Concept Audio", "path_or_url": "AI_____.m4a", "original_filename": "AI_____.m4a"},
            {"topic_id": uuid.UUID("aaaa2222-2222-2222-2222-222222222222"), "type": "video", "description": "OOP in Python", "path_or_url": "OOP____.mp4", "original_filename": "OOP____.mp4"},
            {"topic_id": uuid.UUID("aaaa2222-2222-2222-2222-222222222222"), "type": "audio", "description": "Self Keyword in OOP", "path_or_url": "OOP________self____-_.m4a", "original_filename": "OOP________self____-_.m4a"},
            {"topic_id": uuid.UUID("aaaa2222-2222-2222-2222-222222222222"), "type": "audio", "description": "Super and MRO", "path_or_url": "OOP____Super___MR.m4a", "original_filename": "OOP____Super___MR.m4a"},
            {"topic_id": uuid.UUID("aaaa3333-3333-3333-3333-333333333333"), "type": "video", "description": "LangGraph Tutorial", "path_or_url": "LangGraph___.mp4", "original_filename": "LangGraph___.mp4"},
            {"topic_id": uuid.UUID("aaaa3333-3333-3333-3333-333333333333"), "type": "audio", "description": "LangGraph Pregel", "path_or_url": "LangGraph__AI_____Pregel-_.m4a", "original_filename": "LangGraph__AI_____Pregel-_.m4a"},
            {"topic_id": uuid.UUID("aaaa4444-4444-4444-4444-444444444444"), "type": "audio", "description": "LLM Explanation", "path_or_url": "LLM_____.m4a", "original_filename": "LLM_____.m4a"},
            {"topic_id": uuid.UUID("aaaa5555-5555-5555-5555-555555555555"), "type": "pdf", "description": "Main Resume", "path_or_url": "LDCE_AIML_KOTADIYAAYUSH_RESUME_1.pdf", "original_filename": "LDCE_AIML_KOTADIYAAYUSH_RESUME_1.pdf"},
            {"topic_id": uuid.UUID("aaaa1111-1111-1111-1111-111111111111"), "type": "youtube", "description": "Stable Diffusion Explained", "path_or_url": "https://www.youtube.com/watch?v=fqBfX4-P4P0", "youtube_video_id": "fqBfX4-P4P0"},
            {"topic_id": uuid.UUID("aaaa3333-3333-3333-3333-333333333333"), "type": "link", "description": "LangGraph Documentation", "path_or_url": "https://langchain-ai.github.io/langgraph/"},
        ]

        for r_data in resources_data:
            r = Resource(
                id=uuid.uuid4(),
                topic_id=r_data["topic_id"],
                type=r_data["type"],
                description=r_data["description"],
                path_or_url=r_data["path_or_url"],
                original_filename=r_data.get("original_filename"),
                youtube_video_id=r_data.get("youtube_video_id"),
            )
            db.add(r)
        db.commit()

        print("Seed data inserted successfully!")

    except Exception as e:
        print(f"Error seeding data: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    seed_data()
