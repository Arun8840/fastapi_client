

export interface TableResponse {
  name: string,
  componentId: string,
  keys: string[],
  data: Record<string, any>[],
  id: string
}

export interface GenerateTable {
  componentId?: string | null,
  name?: string | null,
  data: Record<string, any>[],
  keys: string[]
}