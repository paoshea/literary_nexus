export async function fetchCoReadingSession(id: number) {
  const response = await fetch(`/api/co-reading/sessions/${id}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Could not load session");
  const data = await response.json();
  return data.is_active ? data : null;
}

export async function fetchCoReadingList(url: string): Promise<any[]> {
  const response = await fetch(url);
  if (response.status === 404) return [];
  if (!response.ok) throw new Error("Could not load session details");
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("Invalid session details");
  return data;
}
