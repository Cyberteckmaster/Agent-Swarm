import { v4 as uuidv4 } from 'uuid';
import type { DomainEvent, DomainEventType } from '@agentswarm/domain';

export interface EventPublisher {
  publish(event: DomainEvent): Promise<void>;
}

export interface EventSubscriber {
  subscribe(types: DomainEventType[], handler: (event: DomainEvent) => void | Promise<void>): () => void;
}

export class InMemoryEventStore implements EventPublisher, EventSubscriber {
  private events: DomainEvent[] = [];
  private subscribers: Map<DomainEventType, Set<(event: DomainEvent) => void | Promise<void>>> = new Map();
  private sequenceCounter = 0;

  async publish(event: DomainEvent): Promise<void> {
    this.sequenceCounter++;
    const eventWithSequence = { ...event, sequence: this.sequenceCounter };
    this.events.push(eventWithSequence);

    // Notify subscribers
    const handlers = this.subscribers.get(event.type);
    if (handlers) {
      for (const handler of handlers) {
        await handler(eventWithSequence);
      }
    }

    // Also notify wildcard subscribers
    const wildcardHandlers = this.subscribers.get('*' as DomainEventType);
    if (wildcardHandlers) {
      for (const handler of wildcardHandlers) {
        await handler(eventWithSequence);
      }
    }
  }

  subscribe(
    types: DomainEventType[],
    handler: (event: DomainEvent) => void | Promise<void>
  ): () => void {
    for (const type of types) {
      if (!this.subscribers.has(type)) {
        this.subscribers.set(type, new Set());
      }
      this.subscribers.get(type)!.add(handler);
    }

    // Return unsubscribe function
    return () => {
      for (const type of types) {
        this.subscribers.get(type)?.delete(handler);
      }
    };
  }

  getEvents(filters?: {
    missionId?: string;
    taskId?: string;
    types?: DomainEventType[];
    afterSequence?: number;
  }): DomainEvent[] {
    let result = this.events;

    if (filters?.missionId) {
      result = result.filter((e) => e.missionId === filters.missionId);
    }

    if (filters?.taskId) {
      result = result.filter((e) => e.taskId === filters.taskId);
    }

    if (filters?.types && filters.types.length > 0) {
      result = result.filter((e) => filters.types!.includes(e.type));
    }

    if (filters?.afterSequence !== undefined) {
      result = result.filter((e) => e.sequence > filters.afterSequence!);
    }

    return result;
  }

  async getEventsForMission(missionId: string, afterSequence?: number): Promise<DomainEvent[]> {
    return this.getEvents({ missionId, afterSequence });
  }

  clear(): void {
    this.events = [];
    this.sequenceCounter = 0;
  }
}

export function createEvent(
  type: DomainEventType,
  payload: Record<string, unknown>,
  options: {
    organizationId: string;
    projectId?: string;
    missionId?: string;
    taskId?: string;
    agentId?: string;
    traceId?: string;
  }
): DomainEvent {
  return {
    id: uuidv4(),
    createdAt: new Date(),
    updatedAt: new Date(),
    sequence: 0, // Will be set by the store
    organizationId: options.organizationId,
    projectId: options.projectId,
    missionId: options.missionId,
    taskId: options.taskId,
    agentId: options.agentId,
    type,
    payload,
    traceId: options.traceId ?? uuidv4(),
  };
}

// Event factory helpers
export const MissionEvents = {
  created: (data: { missionId: string; organizationId: string; projectId: string; title: string }) =>
    createEvent('mission.created', data, {
      organizationId: data.organizationId,
      projectId: data.projectId,
      missionId: data.missionId,
    }),

  queued: (data: { missionId: string; organizationId: string }) =>
    createEvent('mission.queued', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),

  planningStarted: (data: { missionId: string; organizationId: string }) =>
    createEvent('mission.planning_started', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),

  planned: (data: { missionId: string; organizationId: string; taskCount: number }) =>
    createEvent('mission.planned', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),

  started: (data: { missionId: string; organizationId: string }) =>
    createEvent('mission.started', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),

  completed: (data: { missionId: string; organizationId: string }) =>
    createEvent('mission.completed', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),

  failed: (data: { missionId: string; organizationId: string; error: string }) =>
    createEvent('mission.failed', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),

  cancelled: (data: { missionId: string; organizationId: string }) =>
    createEvent('mission.cancelled', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),
};

export const TaskEvents = {
  created: (data: { taskId: string; missionId: string; organizationId: string; title: string }) =>
    createEvent('task.created', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
      taskId: data.taskId,
    }),

  ready: (data: { taskId: string; missionId: string; organizationId: string }) =>
    createEvent('task.ready', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
      taskId: data.taskId,
    }),

  leased: (data: { taskId: string; missionId: string; organizationId: string; workerId: string }) =>
    createEvent('task.leased', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
      taskId: data.taskId,
    }),

  started: (data: { taskId: string; missionId: string; organizationId: string }) =>
    createEvent('task.started', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
      taskId: data.taskId,
    }),

  retrying: (data: { taskId: string; missionId: string; organizationId: string; attempt: number }) =>
    createEvent('task.retrying', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
      taskId: data.taskId,
    }),

  failed: (data: { taskId: string; missionId: string; organizationId: string; error: string }) =>
    createEvent('task.failed', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
      taskId: data.taskId,
    }),

  completed: (data: { taskId: string; missionId: string; organizationId: string }) =>
    createEvent('task.completed', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
      taskId: data.taskId,
    }),
};

export const ApprovalEvents = {
  requested: (data: { approvalId: string; missionId: string; organizationId: string; action: string; riskLevel: string }) =>
    createEvent('approval.requested', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),

  granted: (data: { approvalId: string; missionId: string; organizationId: string }) =>
    createEvent('approval.granted', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),

  rejected: (data: { approvalId: string; missionId: string; organizationId: string; reason: string }) =>
    createEvent('approval.rejected', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),
};

export const VerificationEvents = {
  started: (data: { missionId: string; organizationId: string }) =>
    createEvent('verification.started', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),

  gatePassed: (data: { missionId: string; organizationId: string; gateId: string }) =>
    createEvent('verification.gate_passed', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),

  gateFailed: (data: { missionId: string; organizationId: string; gateId: string; reason: string }) =>
    createEvent('verification.gate_failed', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),

  completed: (data: { missionId: string; organizationId: string; passed: boolean }) =>
    createEvent('verification.completed', data, {
      organizationId: data.organizationId,
      missionId: data.missionId,
    }),
};
