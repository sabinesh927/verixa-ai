export interface Evidence {
  file: string;
  line: number;
  review: boolean;
}
export interface Requirement {
  text: string;
  links: Evidence[];
}
export interface Revision {
  time: number;
  action: string;
  file?: string;
  before?: string;
}
export interface Project {
  id: string;
  owner: string;
  time: number;
  name: string;
  type: string;
  description: string;
  files: Record<string, string>;
  options: number[];
  req: Requirement[];
  stale: string[];
  log: Revision[];
}
