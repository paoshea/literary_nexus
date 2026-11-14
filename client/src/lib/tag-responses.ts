export function tagResponseList(data: unknown, key: string): any[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object" && Array.isArray((data as any)[key])) return (data as any)[key];
  throw new Error(`Invalid ${key} response`);
}

export function tagClusterResponse(data: unknown) {
  return {
    clusters: tagResponseList(data, "clusters").map(row => ({
      ...row,
      cluster: tagResponseList(row.cluster ?? row.tags, "tags"),
      suggestedParentTag: row.suggestedParentTag ?? row.parentTag,
    })),
  };
}
