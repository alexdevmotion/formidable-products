import { handle } from '@hono/node-server/vercel';
import app from './routes';

export default handle(app);
