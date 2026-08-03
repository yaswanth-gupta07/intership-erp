import { assignments } from '../controllers/operationsController.js'; import { crudRoutes } from './helpers.js'; export default crudRoutes(assignments, 'assignments', undefined, { restore: false });
