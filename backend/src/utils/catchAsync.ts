import { Request, Response, NextFunction } from 'express';

type AsyncFn = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>;

const catchAsync = (fn: AsyncFn) => {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
    // .catch(next) matlab — agar Promise reject hua
    // toh error seedha error middleware mein jaayega
  };
};

export default catchAsync;