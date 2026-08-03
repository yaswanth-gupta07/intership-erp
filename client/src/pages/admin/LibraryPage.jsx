import { CrudPage } from "@/pages/CrudPage";
function LibraryPage() {
  return <CrudPage title="Books" endpoint="/library/books" fields={[{ "key": "title", "label": "Title" }, { "key": "author", "label": "Author" }, { "key": "isbn", "label": "ISBN" }, { "key": "copies", "label": "Copies", "type": "number" }]} />;
}
export {
  LibraryPage as default
};
