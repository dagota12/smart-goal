const API_URL = "http://localhost:8000";

export interface SubTask {
  description: string;
  complexity_score: number;
}

export interface Goal {
  id: number;
  title: string;
  created_at: string;
  subtasks: SubTask[];
}

export async function createGoal(title: string): Promise<Goal> {
  const response = await fetch(`${API_URL}/goals`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title }),
  });

  if (!response.ok) {
    throw new Error("Failed to create goal");
  }

  return response.json();
}
