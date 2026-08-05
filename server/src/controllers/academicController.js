import { crud } from './crudController.js';
export const departments = crud('Department', { softDelete: true });
export const programs = crud('Program', { populate: 'department' });
export const courses = crud('Course', { softDelete: true, populate: 'department program' });
export const subjects = crud('Subject', { populate: 'course department semester faculty' });
export const classSections = crud('ClassSection', { populate: 'course program academicYear semester advisor' });
export const academicYears = crud('AcademicYear');
export const semesters = crud('Semester', { populate: 'academicYear' });
export const faculty = crud('Faculty', { softDelete: true, populate: 'user department subjects' });