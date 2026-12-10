/**
 * Module boundary rule for `src/`.
 *
 *  - `src/core/**` may not import `src/modules/**` at all.
 *  - `src/modules/<x>/**` may import `src/core/**` and `src/modules/<x>/**`
 *    only. Sibling modules, and paths that escape `src`, are rejected.
 *
 * Aliases (`@core`, `@modules`, `@/core`, `@/modules`) and relative imports are
 * both resolved, because the shorthand in the design doc ("allow `core/**` and
 * `modules/<x>/**` only") has to hold for whatever spelling a file uses.
 */

import path from 'node:path'

const RULE_NAME = 'imports'

function toPosix(value) {
  return value.split(path.sep).join('/')
}

/** Path of `filename` relative to the nearest `src/` directory, or null. */
function srcRelative(filename) {
  if (!filename) return null
  const absolute = toPosix(path.resolve(filename))
  const marker = '/src/'
  const index = absolute.lastIndexOf(marker)
  if (index === -1) return null
  return absolute.slice(index + marker.length)
}

/** Where an import lands, inside `src/`, as `core/...` / `modules/x/...`. */
function resolveTarget(filename, specifier) {
  if (specifier.startsWith('.')) {
    const absolute = path.resolve(path.dirname(path.resolve(filename)), specifier)
    return srcRelative(absolute)
  }
  const alias = specifier.startsWith('@/') ? specifier.slice(1) : specifier
  if (alias === '@core' || alias.startsWith('@core/')) {
    return `core${alias.slice('@core'.length)}`
  }
  if (alias === '@modules' || alias.startsWith('@modules/')) {
    return `modules${alias.slice('@modules'.length)}`
  }
  return null // a package or an unrelated path
}

function isCore(target) {
  return target === 'core' || target.startsWith('core/')
}

function isInsideModule(target, moduleName) {
  return target === `modules/${moduleName}` || target.startsWith(`modules/${moduleName}/`)
}

export default {
  rules: {
    [RULE_NAME]: {
      meta: {
        type: 'problem',
        docs: {
          description:
            'Enforce core/module dependency direction: core is independent, modules never import siblings.',
        },
        schema: [],
        messages: {
          coreImportsModule:
            "'{{specifier}}' is a feature module. core must stay independent — move the shared piece into core.",
          siblingModule:
            "'{{specifier}}' crosses a module boundary. {{module}} may import core and modules/{{module}} only.",
          escapesSrc:
            "'{{specifier}}' resolves outside src/. Import from core or your own module instead.",
        },
      },
      create(context) {
        const filename = context.filename ?? context.getFilename()
        const relativeFile = srcRelative(filename)
        if (!relativeFile) return {}

        const inCore = isCore(relativeFile)
        const moduleMatch = /^modules\/([^/]+)\//.exec(relativeFile)
        if (!inCore && !moduleMatch) return {}
        const moduleName = moduleMatch?.[1]

        const report = (node, specifier, messageId, data = {}) =>
          context.report({ node, messageId, data: { specifier, ...data } })

        const check = (node, specifier) => {
          if (typeof specifier !== 'string') return
          const target = resolveTarget(filename, specifier)

          if (inCore) {
            if (target && target.startsWith('modules')) {
              report(node, specifier, 'coreImportsModule')
            } else if (!target && !specifier.startsWith('.') && /^@?\/?modules(\/|$)/.test(specifier)) {
              report(node, specifier, 'coreImportsModule')
            }
            return
          }

          if (!target) {
            // Bare specifier: a package, not a project path. Allowed.
            if (specifier.startsWith('.')) report(node, specifier, 'escapesSrc')
            return
          }

          if (target.startsWith('modules') && !isInsideModule(target, moduleName)) {
            report(node, specifier, 'siblingModule', { module: moduleName })
            return
          }

          if (!isCore(target) && !isInsideModule(target, moduleName)) {
            report(node, specifier, 'escapesSrc')
          }
        }

        return {
          ImportDeclaration: (node) => check(node, node.source.value),
          ExportNamedDeclaration: (node) => {
            if (node.source) check(node, node.source.value)
          },
          ExportAllDeclaration: (node) => check(node, node.source.value),
          ImportExpression: (node) => {
            if (node.source.type === 'Literal') check(node, node.source.value)
          },
        }
      },
    },
  },
}
