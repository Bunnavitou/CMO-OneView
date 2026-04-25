import type {Router, Request, Response} from 'express';
import express from 'express';

type Delegate = {
  findMany: (args?: unknown) => Promise<unknown[]>;
  findUnique: (args: unknown) => Promise<unknown>;
  create: (args: unknown) => Promise<unknown>;
  update: (args: unknown) => Promise<unknown>;
  delete: (args: unknown) => Promise<unknown>;
};

export type CrudOptions = {
  list?: unknown;
  findOne?: unknown;
};

/**
 * Mount standard REST handlers on a router for a Prisma delegate.
 * GET /     list
 * GET /:id  read
 * POST /    create
 * PATCH /:id update
 * DELETE /:id delete
 */
export const mountCrud = (delegate: Delegate, opts: CrudOptions = {}): Router => {
  const router = express.Router();

  router.get('/', async (_req: Request, res: Response) => {
    try {
      const rows = await delegate.findMany(opts.list ?? {});
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({error: (err as Error).message});
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const row = await delegate.findUnique({where: {id: req.params.id}, ...((opts.findOne as object) ?? {})});
      if (!row) return res.status(404).json({error: 'not found'});
      res.json(row);
    } catch (err) {
      console.error(err);
      res.status(500).json({error: (err as Error).message});
    }
  });

  router.post('/', async (req: Request, res: Response) => {
    try {
      const row = await delegate.create({data: req.body});
      res.status(201).json(row);
    } catch (err) {
      console.error(err);
      res.status(400).json({error: (err as Error).message});
    }
  });

  router.patch('/:id', async (req: Request, res: Response) => {
    try {
      const row = await delegate.update({where: {id: req.params.id}, data: req.body});
      res.json(row);
    } catch (err) {
      console.error(err);
      res.status(400).json({error: (err as Error).message});
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      await delegate.delete({where: {id: req.params.id}});
      res.status(204).end();
    } catch (err) {
      console.error(err);
      res.status(400).json({error: (err as Error).message});
    }
  });

  return router;
};
