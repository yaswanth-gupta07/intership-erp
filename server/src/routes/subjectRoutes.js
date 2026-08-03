import { subjects } from '../controllers/academicController.js'; import { crudRoutes } from './helpers.js'; export default crudRoutes(subjects, 'subjects', undefined, { restore: false });
