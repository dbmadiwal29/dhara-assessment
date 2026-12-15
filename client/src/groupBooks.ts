import type { BookGroups, Owner } from "./interfaces";

/**
 * Groups and sorts book records. Duplicate titles are intentionally retained:
 * they may represent books owned by different people.
 */
export function groupAndSortBooks(
  owners: Owner[],
  hardcoverOnly: boolean,
): BookGroups {
  const groups: BookGroups = { adults: [], children: [] };

  owners.forEach((owner) => {
    const category = owner.age >= 18 ? "adults" : "children";

    owner.books.forEach((book) => {
      const isHardcover = book.type.trim().toLowerCase() === "hardcover";

      if (hardcoverOnly && !isHardcover) {
        return;
      }

      groups[category].push({
        name: book.name,
        type: book.type,
        ownerName: owner.name,
      });
    });
  });

  const sortByTitle = (
    a: BookGroups["adults"][number],
    b: BookGroups["adults"][number],
  ) =>
    a.name.localeCompare(b.name, undefined, {
      sensitivity: "base",
      numeric: true,
    });

  groups.adults.sort(sortByTitle);
  groups.children.sort(sortByTitle);

  return groups;
}
