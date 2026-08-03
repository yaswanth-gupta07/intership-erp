import { departments } from '../controllers/academicController.js'; import { crudRoutes } from './helpers.js'; export default crudRoutes(departments, 'departments', undefined, { restore: true });
