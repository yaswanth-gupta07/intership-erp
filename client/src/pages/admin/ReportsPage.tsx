import {CrudPage}from '@/pages/CrudPage'; export default function ReportsPage(){return <CrudPage title="Reports" endpoint="/reports/attendance" fields={[{"key":"studentId","label":"Student ID"}]} />}
