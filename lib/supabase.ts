import { executeAuthAction, executeQuery } from './actions';

let currentUser: any = null;

class NeonQueryProxy {
  private tableName: string;
  private filters: any[] = [];
  private orderConfig: any = null;
  private limitCount: number | null = null;
  private isSingle = false;
  private isCount = false;
  private action: string = 'select';
  private actionData: any = null;
  private selectParams: string = '*';

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  select(query?: string, options?: { count?: 'exact', head?: boolean }) {
    if (query) this.selectParams = query;
    if (options?.count === 'exact') this.isCount = true;
    return this;
  }

  eq(key: string, value: any) {
    this.filters.push({ key, value });
    return this;
  }

  order(key: string, options?: { ascending: boolean }) {
    this.orderConfig = { key, ascending: options?.ascending !== false };
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  insert(data: any) {
    this.action = 'insert';
    this.actionData = data;
    return this;
  }

  update(data: any) {
    this.action = 'update';
    this.actionData = data;
    return this;
  }

  delete() {
    this.action = 'delete';
    return this;
  }

  async then(resolve: any, reject?: any) {
    const payload = {
      table: this.tableName,
      action: this.action,
      filters: this.filters,
      data: this.actionData,
      isSingle: this.isSingle,
      isCount: this.isCount,
      orderConfig: this.orderConfig,
      limitCount: this.limitCount,
      selectParams: this.selectParams
    };

    try {
      const result = await executeQuery(payload);
      resolve(result);
    } catch (e) {
      if (reject) reject(e);
      else resolve({ data: null, error: e });
    }
  }
}

export const supabase = {
  auth: {
    getUser: async () => {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('currentUser');
        if (stored) currentUser = JSON.parse(stored);
      }
      return { data: { user: currentUser }, error: null };
    },
    signInWithPassword: async ({ email, password }: { email: string; password?: string }) => {
      const result = await executeAuthAction('signInWithPassword', { email, password });
      if (result.data?.user) {
        currentUser = result.data.user;
        if (typeof window !== 'undefined') {
          localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
      }
      return result;
    },
    signUp: async ({ email, password, options }: any) => {
      const result = await executeAuthAction('signUp', { email, password });
      if (result.data?.user) {
        currentUser = result.data.user;
        if (typeof window !== 'undefined') {
          localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
      }
      return result;
    },
    signOut: async () => {
      currentUser = null;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('currentUser');
      }
      return { error: null };
    }
  },
  from: (table: string) => new NeonQueryProxy(table)
};
