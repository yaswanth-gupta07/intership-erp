import { settings } from '../controllers/operationsController.js'; import { crudRoutes } from './helpers.js'; export default crudRoutes(settings, 'settings', undefined, { restore: false });
