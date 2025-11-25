const API_URL = "http://localhost:8000";

export interface SubTask {
  id: number;
  description: string;
  complexity_score: number;
  parent_id?: number;
  completed: boolean;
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

export async function getGoal(goalId: number): Promise<Goal> {
  const response = await fetch(`${API_URL}/goals/${goalId}`);

  if (!response.ok) {
    throw new Error("Failed to fetch goal");
  }

  return response.json();
}

export async function toggleSubtaskCompletion(subtaskId: number): Promise<{ id: number; completed: boolean }> {
  const response = await fetch(`${API_URL}/subtasks/${subtaskId}/complete`, {
    method: "PATCH",
  });

  if (!response.ok) {
    throw new Error("Failed to toggle subtask completion");
  }

  return response.json();
}
