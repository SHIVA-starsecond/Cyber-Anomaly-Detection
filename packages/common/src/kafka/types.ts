export interface BaseEvent {
  topic: string;
  data: unknown;
}

export interface KafkaMessageHeader {
  [key: string]: string | undefined;
}

export interface EventEnvelope<T = unknown> {
  eventId: string;
  timestamp: string;
  eventType: string;
  payload: T;
}
