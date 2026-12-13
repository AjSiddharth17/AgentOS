AgentOS - Your Personal AI Operating System

You speak the task. AgentOS makes it happen.

AgentOS is an automation platform powered by AI that translates language-based commands into physical world actions. AgentOS is not a chatbot that responds with information; it's an intelligent agent that can comprehend assignments, design a workflow, navigate websites/apps and carry out actions, all in real-time, or at a later, specified time.

Just provide your task as a command and AgentOS does the rest.

Consider this: You want to send someone a happy birthday wish at 12 midnight. You are, of course, already sleeping. You tell AgentOS to queue a task and it will send your message at the appointed time.

---

Key Features

- Speak or type your task and don't have to navigate through any application yourself.
- Turn a high level task into a series of lower level steps, then perform those steps itself.
- Queue a task to be performed on a specified date/time, and even create recurring task workflows where the platform allows.
- Access and operate on websites – search, browse, click, input data and retrieve data.
- Access and operate on desktop apps and services.
- Send emails and Whats Apps and trigger Google Meet calls.
- Run queries and other tasks via integrated platforms.
- Task Monitoring: Monitors execution status, logs and reports.

Real-World Examples

Instruction| AgentOS Action
"Wish Rahul at midnight" -Queue a birthday wish.
"Find 10 AI internships" -Search sites and collect a list.
"Email this report to my manager" -Send an email via your email account.
"Schedule a Google Meet" -Trigger a Google Meet setup.
"Search for the latest AI news" -Browse websites, get data.

Depends on integrations configured, permissions granted and applications being available.

---

How It Works

AgentOS is an AI reasoner paired with real computer automation.

1. Input: A user inputs a task via text or voice.
2. Understanding: Gemini interprets the request.
3. Planning: The AI creates a plan for execution.
4. Execution: Playwright and other tools act on the plan.
5. Verification: The agent checks execution results.
6. Reporting: The agent reports back on the task.

Architecture

React Frontend
 |
 Node.js + Express
 |
 MongoDB
 |
 Python + FastAPI
 |
 Gemini API
 (AI Planning)
 |
 Execution Engine
 |
 +---------+----------+
 | | |
Playwright App Tools Scheduler
 | | |
 +---------+----------+
 |
 Results & Logs
 |
 React Dashboard

---

Technology Stack

Component| Technologies
Frontend| React.js, JavaScript, HTML, CSS
Backend| Node.js, Express.js
Database| MongoDB, Mongoose
AI Agent| Python, Google Gemini API
API Framework| FastAPI
Browser Automation| Playwright
Structured Outputs| Pydantic
Development Tools| VS Code, Git, GitHub, Postman

---

Project Structure

AgentOS/
 frontend/
 React application
 backend/
 config/
 models/
 routes/
 controllers/
 server.js
 agent/
 app/
 main.py
 gemini.py
 planner.py
 browser.py
 requirements.txt
 README.md

---

Installation and Setup

Requirements: Node.js, Python 3.11+, MongoDB Atlas, Git and a Gemini API key.

1. Clone the repository

git clone YOUR_GITHUB_REPOSITORY_URL
cd AgentOS

2. Backend Setup

cd backend
npm install
npm start

Create a ".env" file:

PORT=5000
MONGO_URI=your_mongodb_connection_string

3. Python Agent Setup

cd agent
python -m venv

Activate on Windows:

.\venv\Scripts\Activate.ps1

Install dependencies:

pip install -r requirements.txt
playwright install chromium

Create "agent/.env":

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_available_gemini_model

Start the agent:

uvicorn app.main:app --reload --port 8000

API documentation: "http://127.0.0.1:8000/docs"

4. Frontend Setup

cd frontend
npm install
npm run dev

Access the web address shown in the terminal.

---

Testing and Validation

Components were tested in isolation and in combination.

- Database: MongoDB, collections, and data store were checked.
- API endpoints, their input validation and error responses.
- Gemini: Tried natural-language prompts and structured execution plans.
- Playwright: Browser, sites, navigation, search, scroll, and scrape functions confirmed.
- End-to-End: Validated task submission, agent execution, and result reporting.
- Scheduling and Integrations: To be tested in isolation.

The system is designed to handle errors such as network failures, bad requests, missing web page elements, and third-party API rate limits.

---

AI-Assisted Development - Code0

Activity| How Code0 Helped| Verification
Project architecture| Organizing application components| Reviewed service structure
Backend APIs| Developing and refining API logic| Tested API responses
MongoDB integration| Assisting with schemas and database operations| Verified stored records
Gemini integration| Implementing AI planning functionality| Tested generated plans
Debugging| Identifying errors and improving code| Reproduced and retested fixes

Security and Limitations

- The API keys are stored in environment variables.
- MongoDB function calls adhere to schema and validation constraints.
- Application integrations require appropriate permissions.

Potential failure points include websites changing, web sites requiring authentication, network failures and third party APIs enforcing rate limits. The scheduler depends on the agent and scheduler environment persisting.

---

Future Scope

- More advanced autonomous decision-making.
- Improved task memory and recovery mechanisms.
- Additional desktop and third-party integrations.
- Better recurring automation and execution analytics.
- Enhanced security and permission controls.

---

Most AI assistants instruct you on how to accomplish a task. AgentOS does the task for you.

AgentOS does it. Whether it's researching, coordinating, scheduling or automating apps, AgentOS merges AI reasoning with real world execution.

Your prompts. Your timetable. Your personal AI operator.
