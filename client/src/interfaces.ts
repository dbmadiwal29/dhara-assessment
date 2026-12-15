export interface Book {
  name: string;
  type: string;
}

export interface Owner {
  name: string;
  age: number;
  books: Book[];
}

export interface DisplayBook extends Book {
  ownerName: string;
}

export interface BookGroups {
  adults: DisplayBook[];
  children: DisplayBook[];
}
