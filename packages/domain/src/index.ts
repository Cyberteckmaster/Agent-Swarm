import { z } from 'zod';

// ============================================
// STATUS / PROVENANCE ENUMS
// ============================================

export const StatusSchema = z.enum([
  'LIVE',
  'CONNECTED',
  'VERIFIED',
  'SIMULATED',
  'FIXTURE',
  'UNAVAILABLE',
  'UNKNOWN',
  'DEGRADED',
  'ERROR',
]);

export type Status = z.infer<typeof StatusSchema>;

// ============================================
// MISSION STATES
// ============================================

export const MissionStatusSchema = z.enum([
  'DRAFT',
  'QUEUED',
  'PLANNING',
  'RUNNING',
  'WAITING_APPROVAL',
  'PAUSED',
  'VERIFYING',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
]);

export type MissionStatus = z.infer<typeof MissionStatusSchema>;

export const MISSION_STATE_TRANSITIONS: Record<MissionStatus, MissionStatus[]> = {
  DRAFT: ['QUEUED', 'CANCELLED'],
  QUEUED: ['PLANNING', 'CANCELLED'],
  PLANNING: ['RUNNING', 'FAILED', 'CANCELLED'],
  RUNNING: ['WAITING_APPROVAL', 'VERIFYING', 'PAUSED', 'FAILED', 'CANCELLED'],
  WAITING_APPROVAL: ['RUNNING', 'CANCELLED'],
  PAUSED: ['RUNNING', 'CANCELLED'],
  VERIFYING: ['COMPLETED', 'FAILED', 'RUNNING'],
  COMPLETED: [],
  FAILED: [],
  CANCELLED: [],
};

// ============================================
// TASK STATES
// ============================================

export const TaskStatusSchema = z.enum([
  'DRAFT',
  'QUEUED',
  'BLOCKED',
  'READY',
  'LEASED',
  'RUNNING',
  'WAITING_APPROVAL',
  'RETRY_WAIT',
  'SUCCEEDED',
  'FAILED',
  'CANCELLED',
  'DEAD_LETTER',
]);

export type TaskStatus = z.infer<typeof TaskStatusSchema>;

// ============================================
// AGENT STATES
// ============================================

export const AgentStatusSchema = z.enum([
  'IDLE',
  'BUSY',
  'OFFLINE',
  'ERROR',
]);

export type AgentStatus = z.infer<typeof AgentStatusSchema>;

// ============================================
// RISK LEVELS
// ============================================

export const RiskLevelSchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);

export type RiskLevel = z.infer<typeof RiskLevelSchema>;

// ============================================
// APPROVAL STATES
// ============================================

export const ApprovalStatusSchema = z.enum(['PENDING', 'APPROVED', 'REJECTED', 'EXPIRED']);

export type ApprovalStatus = z.infer<typeof ApprovalStatusSchema>;

// ============================================
// VERIFICATION GATE STATUS
// ============================================

export const VerificationGateStatusSchema = z.enum([
  'PENDING',
  'RUNNING',
  'PASSED',
  'FAILED',
  'SKIPPED',
  'NOT_RUN',
]);

export type VerificationGateStatus = z.infer<typeof VerificationGateStatusSchema>;

// ============================================
// MCP SERVER STATES
// ============================================

export const MCPServerStatusSchema = z.enum([
  'DISCOVERED',
  'AUTHENTICATING',
  'CONNECTED',
  'DEGRADED',
  'DISCONNECTED',
  'ERROR',
  'RATE_LIMITED',
  'UNAVAILABLE',
]);

export type MCPServerStatus = z.infer<typeof MCPServerStatusSchema>;

// ============================================
// ORGANIZATION ROLES
// ============================================

export const OrganizationRoleSchema = z.enum(['OWNER', 'ADMIN', 'OPERATOR', 'MEMBER', 'VIEWER']);

export type OrganizationRole = z.infer<typeof OrganizationRoleSchema>;

// ============================================
// MEMORY SCOPES
// ============================================

export const MemoryScopeSchema = z.enum([
  'USER',
  'ORGANIZATION',
  'PROJECT',
  'MISSION',
  'AGENT',
  'SKILL',
  'EVIDENCE',
]);

export type MemoryScope = z.infer<typeof MemoryScopeSchema>;

// ============================================
// MODEL CAPABILITIES
// ============================================

export const ModelCapabilitySchema = z.enum([
  'reasoning',
  'coding',
  'analysis',
  'creative',
  'summarization',
  'extraction',
  'translation',
  'vision',
]);

export type ModelCapability = z.infer<typeof ModelCapabilitySchema>;

export const ModelQualitySchema = z.enum(['low', 'normal', 'high', 'highest']);

export type ModelQuality = z.infer<typeof ModelQualitySchema>;

// ============================================
// BASE ENTITIES
// ============================================

export const UUIDSchema = z.string().uuid();
export const TimestampSchema = z.date().or(z.string().transform((s) => new Date(s)));

export const BaseEntitySchema = z.object({
  id: UUIDSchema,
  createdAt: TimestampSchema,
  updatedAt: TimestampSchema,
});

export type BaseEntity = z.infer<typeof BaseEntitySchema>;

// ============================================
// USER & AUTH
// ============================================

export const UserSchema = BaseEntitySchema.extend({
  email: z.string().email(),
  name: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  emailVerified: z.boolean().default(false),
});

export type User = z.infer<typeof UserSchema>;

// ============================================
// ORGANIZATION
// ============================================

export const OrganizationSchema = BaseEntitySchema.extend({
  name: z.string().min(1).max(255),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  logoUrl: z.string().url().optional(),
  settings: z.record(z.unknown()).default({}),
});

export type Organization = z.infer<typeof OrganizationSchema>;

export const MembershipSchema = BaseEntitySchema.extend({
  organizationId: UUIDSchema,
  userId: UUIDSchema,
  role: OrganizationRoleSchema,
  invitedAt: TimestampSchema.optional(),
  acceptedAt: TimestampSchema.optional(),
});

export type Membership = z.infer<typeof MembershipSchema>;

// ============================================
// PROJECT
// ============================================

export const ProjectSchema = BaseEntitySchema.extend({
  organizationId: UUIDSchema,
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  repositoryUrl: z.string().url().optional(),
  defaultBranch: z.string().default('main'),
  settings: z.record(z.unknown()).default({}),
});

export type Project = z.infer<typeof ProjectSchema>;

// ============================================
// MISSION
// ============================================

export const MissionSchema = BaseEntitySchema.extend({
  organizationId: UUIDSchema,
  projectId: UUIDSchema,
  title: z.string().min(1).max(500),
  goal: z.string(),
  status: MissionStatusSchema.default('DRAFT'),
  priority: z.enum(['low', 'normal', 'high', 'critical']).default('normal'),
  budget: z.number().positive().optional(),
  actualCost: z.number().nonnegative().default(0),
  context: z.record(z.unknown()).optional(),
  metadata: z.record(z.unknown()).default({}),
  startedAt: TimestampSchema.optional(),
  completedAt: TimestampSchema.optional(),
  failedAt: TimestampSchema.optional(),
  cancelledAt: TimestampSchema.optional(),
});

export type Mission = z.infer<typeof MissionSchema>;

// ============================================
// TASK
// ============================================

export const TaskSchema = BaseEntitySchema.extend({
  missionId: UUIDSchema,
  title: z.string().min(1).max(500),
  description: z.string().optional(),
  status: TaskStatusSchema.default('DRAFT'),
  priority: z.enum(['low', 'normal', 'high', 'critical']).default('normal'),
  agentProfileId: UUIDSchema.optional(),
  assignedAgentInstanceId: UUIDSchema.optional(),
  attemptCount: z.number().int().nonnegative().default(0),
  maxRetries: z.number().int().positive().default(3),
  timeoutSeconds: z.number().int().positive().optional(),
  input: z.record(z.unknown()).optional(),
  output: z.record(z.unknown()).optional(),
  error: z.string().optional(),
  leasedAt: TimestampSchema.optional(),
  leaseExpiresAt: TimestampSchema.optional(),
  workerId: z.string().optional(),
  startedAt: TimestampSchema.optional(),
  completedAt: TimestampSchema.optional(),
  failedAt: TimestampSchema.optional(),
});

export type Task = z.infer<typeof TaskSchema>;

// ============================================
// TASK DEPENDENCY
// ============================================

export const TaskDependencySchema = BaseEntitySchema.extend({
  taskId: UUIDSchema,
  dependsOnTaskId: UUIDSchema,
  condition: z.enum(['success', 'failure', 'completion']).default('success'),
});

export type TaskDependency = z.infer<typeof TaskDependencySchema>;

// ============================================
// AGENT PROFILE
// ============================================

export const AgentProfileSchema = BaseEntitySchema.extend({
  organizationId: UUIDSchema.optional(),
  name: z.string().min(1).max(255),
  role: z.string().min(1).max(255),
  description: z.string().optional(),
  capabilities: z.array(ModelCapabilitySchema).default([]),
  tools: z.array(z.string()).default([]),
  modelPolicy: z.record(z.unknown()).optional(),
  permissions: z.record(z.unknown()).default({}),
  memoryScope: MemoryScopeSchema.default('MISSION'),
  budgetLimit: z.number().positive().optional(),
  sandboxPolicy: z.record(z.unknown()).optional(),
  isSystem: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export type AgentProfile = z.infer<typeof AgentProfileSchema>;

// ============================================
// MODEL INVOCATION
// ============================================

export const ModelInvocationSchema = BaseEntitySchema.extend({
  taskId: UUIDSchema.optional(),
  provider: z.string(),
  model: z.string(),
  purpose: z.string(),
  request: z.record(z.unknown()),
  response: z.record(z.unknown()).optional(),
  inputTokens: z.number().int().nonnegative().optional(),
  outputTokens: z.number().int().nonnegative().optional(),
  cachedTokens: z.number().int().nonnegative().optional(),
  latencyMs: z.number().int().nonnegative().optional(),
  estimatedCost: z.number().nonnegative().optional(),
  actualCost: z.number().nonnegative().optional(),
  status: z.enum(['pending', 'success', 'failed', 'timeout']).default('pending'),
  error: z.string().optional(),
  providerRequestId: z.string().optional(),
});

export type ModelInvocation = z.infer<typeof ModelInvocationSchema>;

// ============================================
// TOOL INVOCATION
// ============================================

export const ToolInvocationSchema = BaseEntitySchema.extend({
  taskId: UUIDSchema.optional(),
  toolId: z.string(),
  toolName: z.string(),
  input: z.record(z.unknown()),
  output: z.record(z.unknown()).optional(),
  sanitizedOutput: z.record(z.unknown()).optional(),
  startedAt: TimestampSchema,
  finishedAt: TimestampSchema.optional(),
  durationMs: z.number().int().nonnegative().optional(),
  status: z.enum(['pending', 'running', 'success', 'failed', 'timeout']).default('pending'),
  riskLevel: RiskLevelSchema,
  approvalRequired: z.boolean().default(false),
  approvalId: UUIDSchema.optional(),
  error: z.string().optional(),
  artifactIds: z.array(UUIDSchema).default([]),
  evidenceIds: z.array(UUIDSchema).default([]),
});

export type ToolInvocation = z.infer<typeof ToolInvocationSchema>;

// ============================================
// APPROVAL REQUEST
// ============================================

export const ApprovalRequestSchema = BaseEntitySchema.extend({
  missionId: UUIDSchema,
  taskId: UUIDSchema.optional(),
  agentId: UUIDSchema.optional(),
  action: z.string(),
  toolId: z.string().optional(),
  riskLevel: RiskLevelSchema,
  reason: z.string(),
  scope: z.string(),
  requestPayload: z.record(z.unknown()),
  expiresAt: TimestampSchema,
  status: ApprovalStatusSchema.default('PENDING'),
  decidedBy: UUIDSchema.optional(),
  decidedAt: TimestampSchema.optional(),
  decisionReason: z.string().optional(),
});

export type ApprovalRequest = z.infer<typeof ApprovalRequestSchema>;

// ============================================
// EVIDENCE
// ============================================

export const EvidenceSourceSchema = z.object({
  url: z.string().url(),
  canonicalUrl: z.string().url().optional(),
  title: z.string(),
  publisher: z.string().optional(),
  retrievalTimestamp: TimestampSchema,
  retrievalMethod: z.string(),
  contentHash: z.string(),
});

export const EvidencePassageSchema = BaseEntitySchema.extend({
  missionId: UUIDSchema,
  taskId: UUIDSchema.optional(),
  agentId: UUIDSchema.optional(),
  source: EvidenceSourceSchema,
  content: z.string(),
  relevanceScore: z.number().min(0).max(1).optional(),
});

export type EvidencePassage = z.infer<typeof EvidencePassageSchema>;

// ============================================
// VERIFICATION
// ============================================

export const VerificationGateSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum([
    'BUILD',
    'TYPECHECK',
    'LINT',
    'UNIT_TEST',
    'INTEGRATION_TEST',
    'E2E_TEST',
    'SECURITY',
    'ACCESSIBILITY',
    'PERFORMANCE',
    'ACCEPTANCE_CRITERIA',
    'CUSTOM',
  ]),
  command: z.string().optional(),
  required: z.boolean().default(true),
});

export const VerificationRunSchema = BaseEntitySchema.extend({
  missionId: UUIDSchema,
  gates: z.array(VerificationGateSchema),
  status: z.enum(['pending', 'running', 'completed', 'failed']).default('pending'),
  results: z.array(
    z.object({
      gateId: z.string(),
      status: VerificationGateStatusSchema,
      exitCode: z.number().int().optional(),
      output: z.string().optional(),
      evidence: z.array(z.string()).default([]),
      startedAt: TimestampSchema.optional(),
      finishedAt: TimestampSchema.optional(),
    })
  ).default([]),
  startedAt: TimestampSchema.optional(),
  completedAt: TimestampSchema.optional(),
});

export type VerificationRun = z.infer<typeof VerificationRunSchema>;

// ============================================
// ARTIFACT
// ============================================

export const ArtifactSchema = BaseEntitySchema.extend({
  missionId: UUIDSchema,
  taskId: UUIDSchema.optional(),
  creatorId: UUIDSchema.optional(),
  type: z.string(),
  name: z.string(),
  version: z.string().default('1.0.0'),
  storageLocation: z.string(),
  hash: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number().int().nonnegative().optional(),
  verificationStatus: z.enum(['pending', 'verified', 'failed', 'unknown']).default('pending'),
  metadata: z.record(z.unknown()).default({}),
});

export type Artifact = z.infer<typeof ArtifactSchema>;

// ============================================
// SKILL
// ============================================

export const SkillSchema = BaseEntitySchema.extend({
  organizationId: UUIDSchema,
  name: z.string().min(1).max(255),
  description: z.string(),
  trigger: z.string(),
  inputs: z.array(z.object({ name: z.string(), type: z.string(), required: z.boolean() })).default([]),
  outputs: z.array(z.object({ name: z.string(), type: z.string() })).default([]),
  capabilities: z.array(ModelCapabilitySchema).default([]),
  requiredTools: z.array(z.string()).default([]),
  workflow: z.record(z.unknown()),
  successCriteria: z.array(z.string()).default([]),
  verification: z.record(z.unknown()).optional(),
  provenance: z.object({
    missionId: UUIDSchema.optional(),
    createdBy: UUIDSchema,
    createdAt: TimestampSchema,
  }),
  version: z.string(),
  performanceHistory: z.object({
    runs: z.number().int().nonnegative().default(0),
    successRate: z.number().min(0).max(1).default(0),
    averageDurationMs: z.number().int().nonnegative().optional(),
  }).default({ runs: 0, successRate: 0 }),
  isActive: z.boolean().default(true),
});

export type Skill = z.infer<typeof SkillSchema>;

// ============================================
// MEMORY
// ============================================

export const MemorySchema = BaseEntitySchema.extend({
  scope: MemoryScopeSchema,
  scopeId: UUIDSchema.optional(),
  content: z.string(),
  source: z.string(),
  createdBy: UUIDSchema.optional(),
  confidence: z.number().min(0).max(1).default(0.5),
  provenance: z.record(z.unknown()).optional(),
  isPinned: z.boolean().default(false),
  isActive: z.boolean().default(true),
  expiresAt: TimestampSchema.optional(),
});

export type Memory = z.infer<typeof MemorySchema>;

// ============================================
// DOMAIN EVENT
// ============================================

export const DomainEventTypeSchema = z.enum([
  'mission.created',
  'mission.queued',
  'mission.planning_started',
  'mission.planned',
  'mission.started',
  'task.created',
  'task.ready',
  'task.leased',
  'task.started',
  'task.retrying',
  'task.failed',
  'task.completed',
  'agent.started',
  'agent.completed',
  'model.started',
  'model.completed',
  'model.failed',
  'tool.called',
  'tool.completed',
  'tool.failed',
  'approval.requested',
  'approval.granted',
  'approval.rejected',
  'evidence.created',
  'claim.created',
  'artifact.created',
  'verification.started',
  'verification.gate_passed',
  'verification.gate_failed',
  'verification.completed',
  'mission.completed',
  'mission.failed',
  'mission.cancelled',
]);

export type DomainEventType = z.infer<typeof DomainEventTypeSchema>;

export const DomainEventSchema = BaseEntitySchema.extend({
  sequence: z.number().int().positive(),
  organizationId: UUIDSchema,
  projectId: UUIDSchema.optional(),
  missionId: UUIDSchema.optional(),
  taskId: UUIDSchema.optional(),
  agentId: UUIDSchema.optional(),
  type: DomainEventTypeSchema,
  payload: z.record(z.unknown()),
  traceId: z.string(),
});

export type DomainEvent = z.infer<typeof DomainEventSchema>;

// ============================================
// USAGE RECORD
// ============================================

export const UsageRecordSchema = BaseEntitySchema.extend({
  organizationId: UUIDSchema,
  projectId: UUIDSchema.optional(),
  missionId: UUIDSchema.optional(),
  taskId: UUIDSchema.optional(),
  agentId: UUIDSchema.optional(),
  provider: z.string(),
  model: z.string(),
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  cachedTokens: z.number().int().nonnegative().optional(),
  estimatedCost: z.number().nonnegative(),
  actualCost: z.number().nonnegative().optional(),
  category: z.enum(['model', 'tool', 'storage', 'compute']).default('model'),
});

export type UsageRecord = z.infer<typeof UsageRecordSchema>;

// ============================================
// AUDIT EVENT
// ============================================

export const AuditEventSchema = BaseEntitySchema.extend({
  actorId: UUIDSchema.optional(),
  actorType: z.enum(['user', 'system', 'agent']),
  action: z.string(),
  resourceType: z.string(),
  resourceId: UUIDSchema.optional(),
  before: z.record(z.unknown()).optional(),
  after: z.record(z.unknown()).optional(),
  reason: z.string().optional(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
  traceId: z.string(),
});

export type AuditEvent = z.infer<typeof AuditEventSchema>;

// Export all schemas for external use
export const schemas = {
  User: UserSchema,
  Organization: OrganizationSchema,
  Membership: MembershipSchema,
  Project: ProjectSchema,
  Mission: MissionSchema,
  Task: TaskSchema,
  TaskDependency: TaskDependencySchema,
  AgentProfile: AgentProfileSchema,
  ModelInvocation: ModelInvocationSchema,
  ToolInvocation: ToolInvocationSchema,
  ApprovalRequest: ApprovalRequestSchema,
  EvidencePassage: EvidencePassageSchema,
  VerificationRun: VerificationRunSchema,
  Artifact: ArtifactSchema,
  Skill: SkillSchema,
  Memory: MemorySchema,
  DomainEvent: DomainEventSchema,
  UsageRecord: UsageRecordSchema,
  AuditEvent: AuditEventSchema,
};
