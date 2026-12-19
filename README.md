# ts-is-present

Small TypeScript type guards for filtering nullish values and narrowing object properties.

## Filter nullish values with modern TypeScript

Since TypeScript 5.5, the compiler can infer type predicates from common checks in filter callbacks. For new code targeting TypeScript 5.5 or later, use a direct check:

```ts
type User = { id: number; name: string };

const candidates: Array<User | null | undefined> = [
  { id: 1, name: 'Ada' },
  null,
  undefined,
  { id: 2, name: 'Lin' },
];

const users = candidates.filter(user => user != null);
// users: User[]
```

> **Watch the operator:** `!= null` uses loose inequality on purpose. JavaScript treats `null == undefined` as true, so `value != null` removes both `null` and `undefined`. By contrast, `value !== null` removes only `null` and leaves `undefined` in the result. TypeScript infers `User[]` for the example above.

Use the comparison that matches what you want to remove:

```ts
const values: Array<string | null | undefined> = ['ready', null, undefined];

const withoutUndefined = values.filter(value => value !== undefined);
// (string | null)[]

const withoutNull = values.filter(value => value !== null);
// (string | undefined)[]

const withoutEither = values.filter(value => value != null);
// string[]
```

These checks remove only `null` and/or `undefined`; they keep valid falsy values such as `0`, `false`, and `''`. Avoid `filter(Boolean)` when those values are meaningful.

TypeScript infers a predicate only for suitable boolean checks, such as a single return expression that narrows the parameter. The [TypeScript 5.5 release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html) describe the inference rules and examples.

## Legacy nullish helpers

The package still exports `isPresent`, `isDefined`, and `isFilled` for compatibility with older TypeScript compilers and for callers that want named, reusable predicates. They are deprecated for new code targeting TypeScript 5.5 or later because the direct checks above provide the same narrowing without an import.

- `isPresent` removes both `null` and `undefined` (including `void` values, which are `undefined` at runtime).
- `isDefined` removes `undefined` and keeps `null`.
- `isFilled` removes `null` and keeps `undefined`.

The helpers remain available; deprecation does not remove them. Projects using TypeScript 4.1 through 5.4 can continue using them when an inline callback does not narrow the filtered array.

## Require a non-nullish value at an object key

`hasPresentKey` is still useful when a filtered result should have a required, non-nullish property. A direct property check narrows the property while the callback runs, but does not generally change the element type returned by `filter` when that property is optional.

```ts
import { hasPresentKey } from 'ts-is-present';

type RemoteFile = { path: string; url?: string | null };

const files: RemoteFile[] = [
  { path: 'readme' },
  { path: 'logo', url: null },
  { path: 'manual', url: 'https://example.com/manual' },
];

const filesWithUrl = files.filter(hasPresentKey('url'));
// Array<RemoteFile & { url: string }>

const firstUrl: string = filesWithUrl[0].url;
```

The equivalent inline type guard is more verbose:

```ts
const filesWithUrl = files.filter(
  (file): file is RemoteFile & { url: string } => file.url != null
);
```

`hasPresentKey` checks for a non-nullish value, not whether the property is an own property. It keeps falsy values such as an empty string, zero, or `false`.

## Filter by a property value

For a discriminated union, TypeScript 5.5 and later can infer the narrowed variant from an ordinary comparison. You do not need `hasValueAtKey` or an `as const` cast for this common case:

```ts
type Media =
  | { kind: 'image'; imageUrl: string }
  | { kind: 'pdf'; pageCount: number };

const media: Media[] = [
  { kind: 'image', imageUrl: 'https://example.com/photo.png' },
  { kind: 'pdf', pageCount: 12 },
];

const images = media.filter(item => item.kind === 'image');
// Array<{ kind: 'image'; imageUrl: string }>
```

`hasValueAtKey` remains useful when you want a reusable predicate or when narrowing a property on an object that is not a discriminated union:

```ts
import { hasValueAtKey } from 'ts-is-present';

type Job = { status: 'queued' | 'running' | null; name: string };
const jobs: Job[] = [
  { status: 'queued', name: 'index' },
  { status: 'running', name: 'build' },
];

const queuedJobs = jobs.filter(hasValueAtKey('status', 'queued' as const));
// Array<Job & { status: 'queued' }>
```

The `as const` keeps the helper's generic value parameter as the literal `'queued'` instead of widening it to `string`.

## TypeScript compatibility

The package's named nullish guards are still available for older compiler versions. The README examples that rely on inferred predicates require TypeScript 5.5 or later. The package currently builds its own source with TypeScript 4.1, so that build does not exercise the newer inference behavior.

## Contributors

- [Jack Tomaszewski](https://github.com/jtomaszewski)
- [Robert Massaioli](https://github.com/robertmassaioli) (Maintainer)
