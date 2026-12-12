from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, Field

from app.gemini import client, MODEL_NAME


class AgentStep(BaseModel):
    step_number: int
    action: Literal[
        "open_url",
        "click",
        "type",
        "press_key",
        "scroll",
        "extract_text",
        "wait"
    ]
    description: str
    target: str = ""
    value: str = ""


class AgentPlan(BaseModel):
    task_summary: str
    scheduled_at: Optional[str] = Field(
        default=None,
        description="ISO 8601 local datetime string (YYYY-MM-DDTHH:MM:SS) if the user specified a future time to run, otherwise null."
    )
    steps: List[AgentStep] = Field(max_length=12)


def create_plan(user_instruction: str) -> AgentPlan:
    now = datetime.now().astimezone()
    current_time_str = now.strftime("%Y-%m-%d %H:%M:%S (%A, %Z)")

    prompt = f"""
    You are the planning engine of AgentOS.
    Current local date and time: {current_time_str}

    Convert the user's task into a safe, ordered browser
    automation plan.

    Rules:
    1. Break the task into small steps.
    2. Use only the allowed actions: open_url, click, type, press_key, scroll, extract_text, wait.
    3. Scheduling:
       - If the user specifies a target clock time or delay (e.g., "at 4:09 am", "in 15 minutes", "tomorrow at 10am"), compute the exact future timestamp in ISO 8601 format (YYYY-MM-DDTHH:MM:SS) relative to the current local time above and set 'scheduled_at'.
       - If that clock time has already passed today (e.g., current time is 4:11 AM and user says "at 4:09 am"), assume the next occurrence (tomorrow at 04:09:00).
       - Do NOT add long 'wait' steps for the scheduled delay inside 'steps'; 'steps' should contain only the browser actions to run when 'scheduled_at' arrives.
       - If no time is specified, set 'scheduled_at' to null.
    4. For open_url: put the FULL valid URL starting with https:// in 'target' (e.g., "https://www.google.com/search?q=how+to+bake+a+cake") and leave 'value' as "". NEVER put "browser_address_bar" in 'target'.
    5. When asked to search Google or the web, navigate directly to the search URL (e.g., "https://www.google.com/search?q=...") using open_url instead of typing on the homepage, unless explicitly asked to type into the search bar.
    6. For type: put a valid CSS selector in 'target' and the text to type in 'value'. To submit an input, follow it with press_key where 'value' is "Enter".
    7. For WhatsApp Web messaging tasks:
       - Step 1: open_url with target="https://web.whatsapp.com/"
       - Step 2: wait with value="10" (for WhatsApp Web to finish syncing chats)
       - Step 3: click the search box with target='div[contenteditable="true"][data-tab="3"], [aria-label*="Search" i][role="textbox"]'
       - Step 4: type contact name into the search box with target='div[contenteditable="true"][data-tab="3"], [aria-label*="Search" i][role="textbox"]' and value="<contact>"
       - Step 5: wait with value="2" (for search results to filter)
       - Step 6: press_key with value="Enter" (to open the matching chat)
       - Step 7: wait with value="1"
       - Step 8: type message into the chat box with target='footer div[contenteditable="true"], footer [role="textbox"]' and value="<message>"
       - Step 9: press_key with value="Enter" (to send the message)
    8. For Google Meet call tasks (calling a contact by name or email):
       - Step 1: open_url with target="https://meet.google.com/"
       - Step 2: wait with value="3"
       - Step 3: click the Calls tab in the left sidebar with target='a[href*="calling"], [aria-label="Calls"], :text-is("Calls")'
       - Step 4: wait with value="2"
       - Step 5: type the contact name or email into the search/dial box with target='input[placeholder*="Search" i], input[aria-label*="Search" i], input[type="text"]' and value="<contact_name_or_email>"
       - Step 6: wait with value="2"
       - Step 7: click the matching contact result with target='[role="option"], [role="listitem"], li:has-text("<contact_name_or_email>")'
       - Step 8: wait with value="1"
       - Step 9: click the call button with target='button[aria-label*="call" i], button:has-text("Call"), button:has-text("Video call")'
    9. For Gmail email sending tasks (whether given a contact name OR an email address):
       - NEVER search the inbox for a contact's email address first; Gmail's "To" field automatically resolves contact names via autocomplete.
       - Step 1: open_url with target="https://mail.google.com/"
       - Step 2: wait with value="4" (for Gmail to load)
       - Step 3: click the Compose button with target='.T-I.T-I-KE.L3, div[role="button"]:has-text("Compose")'
       - Step 4: wait with value="1"
       - Step 5: type the recipient name or email address into the To field with target='input[aria-label*="To" i], input.vO' and value="<recipient_name_or_email>"
       - Step 6: wait with value="2" (for Gmail contact autocomplete suggestion to appear)
       - Step 7: press_key with value="Enter" (to select the autocomplete contact and lock the recipient chip)
       - Step 8: type the subject into the Subject field with target='input[name="subjectbox"]' and value="<subject>"
       - Step 9: type the email body into the message box with target='div[aria-label="Message Body"], div.Am.Al.editable' and value="<body>"
       - Step 10: click the Send button with target='div[aria-label*="Send" i][role="button"], div.T-I.J-J5-Ji.aoO.v7.T-I-atl.L3'
    10. For click: put a valid CSS selector in 'target' and leave 'value' as "".
    11. For extract_text: put a CSS selector (e.g., "body" or "#search") in 'target' and leave 'value' as "".
    12. For wait: leave 'target' as "" and put seconds in 'value' (e.g., "2").
    13. Never invent website results.
    14. Do not purchase, delete data, or make financial/irreversible account changes, but DO complete explicit user-requested actions like searching, messaging, sending an email, or placing a call.

    User task: {user_instruction}
    """

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config={
            "response_mime_type": "application/json",
            "response_json_schema": AgentPlan.model_json_schema()
        }
    )

    return AgentPlan.model_validate_json(response.text)