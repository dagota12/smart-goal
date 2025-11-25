const API_URL = "http://localhost:8000";

export interface SubTask {
  id: number;
  description: string;
  complexity_score: number;
  parent_id?: number;
  children: SubTask[];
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

export async function getGoals(): Promise<Goal[]> {
  const response = await fetch(`${API_URL}/goals`);

  if (!response.ok) {
    throw new Error("Failed to fetch goals");
  }

  return response.json();
}
