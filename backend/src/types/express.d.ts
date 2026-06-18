declare global {
  namespace Express {
    interface UserContext {
      id: string;
      email: string | null;
      jwt: string;
    }
    interface Request {
      user?: UserContext;
    }
  }
}

export {};
