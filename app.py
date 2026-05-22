import os
import uuid
from functools import wraps
from flask import Flask, render_template, request, redirect, url_for, flash, send_from_directory, session
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.secret_key = "topic-manager-secret-key"

# Hardcoded credentials
USERNAME = "karma"
PASSWORD = "karma123"

# Login required decorator
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not session.get('logged_in'):
            flash("Please log in to access this page.", "error")
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function
app.config['UPLOAD_FOLDER'] = 'uploads'

# Ensure directories exist
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs(os.path.join(app.config['UPLOAD_FOLDER'], 'thumbnails'), exist_ok=True)

# In-memory data storage (populated with existing project files)
major_topics = [
    {"id": "major_ai", "name": "Artificial Intelligence (AI)"},
    {"id": "major_oop", "name": "Object-Oriented Programming (OOP)"},
    {"id": "major_langgraph", "name": "LangGraph & LLM"},
    {"id": "major_career", "name": "Career & Resumes"}
]

topics = [
    {"id": "topic_ai", "name": "AI Fundamentals", "difficulty": "Medium", "major_id": "major_ai", "major_name": "Artificial Intelligence (AI)"},
    {"id": "topic_oop", "name": "Python OOP", "difficulty": "Hard", "major_id": "major_oop", "major_name": "Object-Oriented Programming (OOP)"},
    {"id": "topic_langgraph", "name": "LangGraph Framework", "difficulty": "Hard", "major_id": "major_langgraph", "major_name": "LangGraph & LLM"},
    {"id": "topic_llm", "name": "LLM Concepts", "difficulty": "Medium", "major_id": "major_langgraph", "major_name": "LangGraph & LLM"},
    {"id": "topic_resume", "name": "My Resumes", "difficulty": "Easy", "major_id": "major_career", "major_name": "Career & Resumes"}
]

resources = [
    # AI Fundamentals
    {"id": str(uuid.uuid4()), "topic_id": "topic_ai", "type": "video", "description": "AI Introduction Video", "path_or_url": "AI.mp4", "original_filename": "AI.mp4", "youtube_video_id": None, "thumbnail_path": None},
    {"id": str(uuid.uuid4()), "topic_id": "topic_ai", "type": "video", "description": "AI Deep Dive", "path_or_url": "AI__.mp4", "original_filename": "AI__.mp4", "youtube_video_id": None, "thumbnail_path": None},
    {"id": str(uuid.uuid4()), "topic_id": "topic_ai", "type": "audio", "description": "AI Concept Audio", "path_or_url": "AI_____.m4a", "original_filename": "AI_____.m4a", "youtube_video_id": None, "thumbnail_path": None},
    
    # Python OOP
    {"id": str(uuid.uuid4()), "topic_id": "topic_oop", "type": "video", "description": "OOP in Python", "path_or_url": "OOP____.mp4", "original_filename": "OOP____.mp4", "youtube_video_id": None, "thumbnail_path": None},
    {"id": str(uuid.uuid4()), "topic_id": "topic_oop", "type": "audio", "description": "Self Keyword in OOP", "path_or_url": "OOP________self____-_.m4a", "original_filename": "OOP________self____-_.m4a", "youtube_video_id": None, "thumbnail_path": None},
    {"id": str(uuid.uuid4()), "topic_id": "topic_oop", "type": "audio", "description": "Super and MRO", "path_or_url": "d00de855-52f3-4e16-8e38-5742fcc8fe11__OOP____Super___MR.m4a", "original_filename": "d00de855-52f3-4e16-8e38-5742fcc8fe11__OOP____Super___MR.m4a", "youtube_video_id": None, "thumbnail_path": None},
    
    # LangGraph
    {"id": str(uuid.uuid4()), "topic_id": "topic_langgraph", "type": "video", "description": "LangGraph Tutorial", "path_or_url": "LangGraph___.mp4", "original_filename": "LangGraph___.mp4", "youtube_video_id": None, "thumbnail_path": None},
    {"id": str(uuid.uuid4()), "topic_id": "topic_langgraph", "type": "audio", "description": "LangGraph Pregel", "path_or_url": "LangGraph__AI_____Pregel-_.m4a", "original_filename": "LangGraph__AI_____Pregel-_.m4a", "youtube_video_id": None, "thumbnail_path": None},
    
    # LLM
    {"id": str(uuid.uuid4()), "topic_id": "topic_llm", "type": "audio", "description": "LLM Explanation", "path_or_url": "LLM_____.m4a", "original_filename": "LLM_____.m4a", "youtube_video_id": None, "thumbnail_path": None},
    
    # Resumes
    {"id": str(uuid.uuid4()), "topic_id": "topic_resume", "type": "pdf", "description": "Main Resume", "path_or_url": "LDCE_AIML_KOTADIYAAYUSH_RESUME_1.pdf", "original_filename": "LDCE_AIML_KOTADIYAAYUSH_RESUME_1.pdf", "youtube_video_id": None, "thumbnail_path": None},
    
    # External Links (Example)
    {"id": str(uuid.uuid4()), "topic_id": "topic_ai", "type": "youtube", "description": "Stable Diffusion Explained", "path_or_url": "https://www.youtube.com/watch?v=fqBfX4-P4P0", "original_filename": None, "youtube_video_id": "fqBfX4-P4P0", "thumbnail_path": None},
    {"id": str(uuid.uuid4()), "topic_id": "topic_langgraph", "type": "link", "description": "LangGraph Documentation", "path_or_url": "https://langchain-ai.github.io/langgraph/", "original_filename": None, "youtube_video_id": None, "thumbnail_path": None}
]

@app.context_processor
def utility_processor():
    def get_row_color_class(difficulty):
        return {
            'Easy': 'tag-easy',
            'Medium': 'tag-medium',
            'Hard': 'tag-hard'
        }.get(difficulty, '')
    return dict(get_row_color_class=get_row_color_class)

@app.route('/login', methods=['GET', 'POST'])
def login():
    if session.get('logged_in'):
        return redirect(url_for('index'))

    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')

        if username == USERNAME and password == PASSWORD:
            session['logged_in'] = True
            session['username'] = username
            flash("Logged in successfully!", "success")
            return redirect(url_for('index'))
        else:
            flash("Invalid username or password.", "error")

    return render_template('login.html')

@app.route('/logout')
def logout():
    session.clear()
    flash("Logged out successfully.", "success")
    return redirect(url_for('login'))

@app.route('/', methods=['GET', 'POST'])
@login_required
def index():
    if request.method == 'POST':
        name = request.form.get('name')
        difficulty = request.form.get('difficulty')
        major_id = request.form.get('major_topic_id')
        major_name = next((m['name'] for m in major_topics if m['id'] == major_id), None)
        
        new_topic = {
            "id": str(uuid.uuid4()),
            "name": name,
            "difficulty": difficulty,
            "major_id": major_id,
            "major_name": major_name
        }
        topics.append(new_topic)
        flash("Topic added successfully!", "success")
        return redirect(url_for('index'))
    
    # Filtering logic
    f_major_id = request.args.get('filter_major_id')
    f_difficulty = request.args.get('filter_difficulty')
    
    filtered_topics = topics
    if f_major_id:
        filtered_topics = [t for t in filtered_topics if t['major_id'] == f_major_id]
    if f_difficulty:
        filtered_topics = [t for t in filtered_topics if t['difficulty'] == f_difficulty]
        
    return render_template('index.html', topics=filtered_topics, major_topics=major_topics)

@app.route('/topics', methods=['GET', 'POST'])
@login_required
def manage_major_topics():
    if request.method == 'POST':
        name = request.form.get('name')
        if name:
            major_topics.append({"id": str(uuid.uuid4()), "name": name})
            flash("Major topic added!", "success")
        return redirect(url_for('manage_major_topics'))
    return render_template('major_topics.html', major_topics=major_topics)

@app.route('/topic/<topic_id>', methods=['GET', 'POST'])
@login_required
def topic_details(topic_id):
    topic = next((t for t in topics if t['id'] == topic_id), None)
    if not topic:
        flash("Topic not found.", "error")
        return redirect(url_for('index'))
    
    if request.method == 'POST':
        res_type = request.form.get('resource_type')
        desc = request.form.get('description')
        path_url = ""
        orig_name = None
        yt_id = None
        
        if res_type == 'link':
            path_url = request.form.get('link_url')
        elif res_type == 'youtube':
            path_url = request.form.get('youtube_url')
            if 'v=' in path_url:
                yt_id = path_url.split('v=')[1].split('&')[0]
            elif 'youtu.be/' in path_url:
                yt_id = path_url.split('youtu.be/')[1].split('?')[0]
        else:
            file = request.files.get('file')
            if file:
                filename = secure_filename(f"{uuid.uuid4()}_{file.filename}")
                file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
                path_url = filename
                orig_name = file.filename
                
        resources.append({
            "id": str(uuid.uuid4()),
            "topic_id": topic_id,
            "type": res_type,
            "description": desc,
            "path_or_url": path_url,
            "original_filename": orig_name,
            "youtube_video_id": yt_id,
            "thumbnail_path": None
        })
        flash("Resource added successfully!", "success")
        return redirect(url_for('topic_details', topic_id=topic_id))
        
    topic_resources = [r for r in resources if r['topic_id'] == topic_id]
    return render_template('topic_details.html', topic=topic, resources=topic_resources)

@app.route('/delete_topic/<topic_id>', methods=['POST'])
@login_required
def delete_topic(topic_id):
    global topics, resources
    topics = [t for t in topics if t['id'] != topic_id]
    resources = [r for r in resources if r['topic_id'] != topic_id]
    flash("Topic deleted successfully.", "success")
    return redirect(url_for('index'))

@app.route('/delete_major_topic/<major_id>', methods=['POST'])
@login_required
def delete_major_topic(major_id):
    global major_topics
    major_topics = [m for m in major_topics if m['id'] != major_id]
    for t in topics:
        if t['major_id'] == major_id:
            t['major_id'] = None
            t['major_name'] = None
    flash("Major topic deleted.", "success")
    return redirect(url_for('manage_major_topics'))

@app.route('/delete_resource/<resource_id>', methods=['POST'])
@login_required
def delete_resource(resource_id):
    global resources
    res = next((r for r in resources if r['id'] == resource_id), None)
    if res:
        tid = res['topic_id']
        resources = [r for r in resources if r['id'] != resource_id]
        flash("Resource deleted.", "success")
        return redirect(url_for('topic_details', topic_id=tid))
    return redirect(url_for('index'))

@app.route('/uploads/<path:filename>')
@login_required
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

if __name__ == '__main__':
    app.run(debug=True)