const point = (percent) => percent >= 90 ? 10 : percent >= 80 ? 9 : percent >= 70 ? 8 : percent >= 60 ? 7 : percent >= 50 ? 6 : percent >= 45 ? 5 : 0;
export const gradeFor = (marks, max) => { const p = max ? (marks / max) * 100 : 0; return { gradePoint: point(p), grade: p >= 90 ? 'O' : p >= 80 ? 'A+' : p >= 70 ? 'A' : p >= 60 ? 'B+' : p >= 50 ? 'B' : p >= 45 ? 'C' : 'F' }; };
export const calculateGPA = (rows) => { const weight = rows.reduce((s, r) => s + (r.credits || 1), 0); return weight ? Number((rows.reduce((s, r) => s + r.gradePoint * (r.credits || 1), 0) / weight).toFixed(2)) : 0; };
