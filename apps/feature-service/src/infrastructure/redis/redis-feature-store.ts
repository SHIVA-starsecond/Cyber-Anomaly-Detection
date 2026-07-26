import Redis from 'ioredis';

export class RedisFeatureStore {
  constructor(private redis: Redis) {}

  async incrementLoginFailures(userId: string, windowSeconds: number = 300): Promise<number> {
    const key = `user:${userId}:login_fails_5m`;
    const count = await this.redis.incr(key);
    if (count === 1) {
      await this.redis.expire(key, windowSeconds);
    }
    return count;
  }

  async getLoginFailures(userId: string): Promise<number> {
    const key = `user:${userId}:login_fails_5m`;
    const val = await this.redis.get(key);
    return val ? parseInt(val, 10) : 0;
  }

  async incrementCommandCount(userId: string, windowSeconds: number = 3600): Promise<number> {
    const key = `user:${userId}:cmd_count_1h`;
    const count = await this.redis.incr(key);
    if (count === 1) {
      await this.redis.expire(key, windowSeconds);
    }
    return count;
  }

  async getCommandCount(userId: string): Promise<number> {
    const key = `user:${userId}:cmd_count_1h`;
    const val = await this.redis.get(key);
    return val ? parseInt(val, 10) : 0;
  }
}
