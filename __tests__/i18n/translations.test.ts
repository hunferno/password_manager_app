import { resources } from "../../i18n/resources";

type Tree = { [key: string]: Tree | string | readonly string[] };

/** Liste « chemin -> valeur » de toutes les feuilles d'un namespace. */
function flatten(tree: Tree, prefix = ""): Record<string, string | readonly string[]> {
  const out: Record<string, string | readonly string[]> = {};
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string" || Array.isArray(value)) out[path] = value as string | readonly string[];
    else Object.assign(out, flatten(value as Tree, path));
  }
  return out;
}

const variables = (text: string) => [...text.matchAll(/{{\s*(\w+)\s*}}/g)].map((m) => m[1]).sort();

const languages = Object.keys(resources) as (keyof typeof resources)[];
const namespaces = Object.keys(resources.fr) as (keyof typeof resources.fr)[];

describe.each(namespaces)("namespace %s", (ns) => {
  const reference = flatten(resources.fr[ns] as unknown as Tree);

  it.each(languages)("%s a exactement les mêmes clés que le français", (lng) => {
    const translated = flatten(resources[lng][ns] as unknown as Tree);
    expect(Object.keys(translated).sort()).toEqual(Object.keys(reference).sort());
  });

  it.each(languages)("%s n'a aucun texte vide", (lng) => {
    const translated = flatten(resources[lng][ns] as unknown as Tree);
    for (const [key, value] of Object.entries(translated)) {
      const texts = typeof value === "string" ? [value] : value;
      expect({ key, empty: texts.some((t) => t.trim() === "") }).toEqual({ key, empty: false });
    }
  });

  it.each(languages)("%s utilise les mêmes variables {{…}} que le français", (lng) => {
    const translated = flatten(resources[lng][ns] as unknown as Tree);
    for (const [key, value] of Object.entries(reference)) {
      if (typeof value !== "string") {
        expect({ key, length: (translated[key] as readonly string[]).length }).toEqual({ key, length: value.length });
        continue;
      }
      expect({ key, vars: variables(translated[key] as string) }).toEqual({ key, vars: variables(value) });
    }
  });
});
