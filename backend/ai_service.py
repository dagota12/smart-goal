import os
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from pydantic import BaseModel, Field
from typing import List

class SubTask(BaseModel):
    description: str = Field(description="The actionable step description")
    complexity_score: int = Field(description="Complexity score from 1-10")
    children: List['SubTask'] = Field(default=[], description="Optional nested sub-tasks for complex steps")

class GoalBreakdown(BaseModel):
    subtasks: List[SubTask] = Field(description="List of 5 actionable subtasks, some may have nested children")

def break_down_goal(goal_text: str):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY not set")

    llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash", google_api_key=api_key)
    parser = JsonOutputParser(pydantic_object=GoalBreakdown)

    prompt = PromptTemplate(
        template="""Break down the following goal into 5 actionable steps. For complex steps (complexity > 6), also provide 2-3 nested sub-tasks.
        
Return a JSON object with a list of subtasks. Each subtask should have:
- description: clear actionable step
- complexity_score: 1-10 rating
- children: array of nested sub-tasks (optional, for complex steps only)

{format_instructions}

Goal: {goal}
""",
        input_variables=["goal"],
        partial_variables={"format_instructions": parser.get_format_instructions()},
    )

    chain = prompt | llm | parser

    try:
        result = chain.invoke({"goal": goal_text})
        # The parser might return the dict directly or wrapped. 
        # Based on the pydantic object, it should be a dict with 'subtasks' key.
        return result.get("subtasks", [])
    except Exception as e:
        print(f"Error calling Gemini: {e}")
        # Return empty list or handle error appropriately
        return []
