import { events } from '../controllers/operationsController.js'; import { crudRoutes } from './helpers.js'; export default crudRoutes(events, 'events', undefined, { restore: false });
