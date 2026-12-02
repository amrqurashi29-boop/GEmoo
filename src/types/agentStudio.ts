export type AgentCategory =
  | 'automation'
  | 'research'
  | 'app_builder'
  | 'data_memory'
  | 'governance';

export type BrainTierId =
  | 'micro_local'
  | 'medium_local'
  | 'heavy_local'
  | 'cloud_gemini';

export type TargetNodeId =
  | 'server_hg'
  | 'laptop_amr'
  | 'mobile_a23'
  | 'cloud_gcp'
  | 'auto_hybrid';

export type ConnectorEcosystem = 'google' | 'microsoft' | 'dev_mcp' | 'local_system';

export interface EcosystemConnector {
  id: string;
  name: string;
  nameAr: string;
  ecosystem: ConnectorEcosystem;
  protocol: 'MCP' | 'OAuth / REST' | 'Webhook' | 'GraphQL' | 'Local Socket';
  readOnlyDefault: boolean;
  descriptionAr: string;
  mcpPackageOrEndpoint: string;
}

export interface AgentSkill {
  id: string;
  nameAr: string;
  code: string;
  category: AgentCategory;
  descriptionAr: string;
}

export interface CustomAgentBlueprint {
  id: string;
  name: string;
  titleAr: string;
  category: AgentCategory;
  goalAr: string;
  brainTier: BrainTierId;
  targetNode: TargetNodeId;
  connectors: string[];
  skills: string[];
  humanApproval: 'always_ask' | 'auto_read_only';
  autoBootstrap: boolean;
  outputTarget: string;
  createdAt: string;
  isTemplate?: boolean;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ArchitectAssistResponse {
  answerMarkdown: string;
  sources: GroundingSource[];
  suggestedBlueprint?: Partial<CustomAgentBlueprint>;
}
