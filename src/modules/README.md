# modules/

Feature modules arrive one stage at a time: `auth`, `catalog`, `cart`,
`orders`, `designer`, `feed`, `chat` and `admin`.

Each module owns the same four layers:

```
modules/<name>/
  domain/entities/           pure TypeScript types
  domain/repositories/       interfaces only (e.g. BeadRepository)
  infrastructure/repositories/  factories: createBeadRepository(api: ApiClient)
  application/dto|mappers|usecases/
  presentation/hooks|components|pages|routes.tsx
```

Boundary rule (enforced by ESLint, not convention):

- `modules/<x>/**` may import `core/**` and `modules/<x>/**` only — never a
  sibling module.
- `core/**` may not import `modules/**` at all.

`eslint-rules/module-boundaries.js` resolves both relative paths and the
`@core` / `@modules` aliases, so the rule cannot be dodged by spelling.
