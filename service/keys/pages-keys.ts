export const pageKeys = {
  all: ["pages"],
  create: ["pages-create"],
  remove: ["pages-remove"],

  // * for components
  get_components: (pageId: string) => ["pages-get-components", pageId],
  add_component: ["pages-add-component"],
  remove_component: ["pages-remove-component"],

  // * for children
  add_children: ["pages-add-children"],
  remove_children: ["pages-remove-children"],
};
