import { courses } from '../controllers/academicController.js'; import { crudRoutes } from './helpers.js'; export default crudRoutes(courses, 'courses', undefined, { restore: true });
