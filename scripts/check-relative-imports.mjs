import fs from 'node:fs'
import path from 'node:path'

const startingDirectory = path.resolve(process.cwd())
const repositoryRoot = path.basename(startingDirectory) === 'backend'
    ? path.dirname(startingDirectory)
    : startingDirectory

const roots = [
    path.join(repositoryRoot, 'backend'),
    path.join(repositoryRoot, 'frontend', 'src'),
    path.join(repositoryRoot, 'admin', 'src')
]
const extensions = ['.js', '.jsx', '.mjs', '.cjs', '.json', '.svg', '.png', '.jpg', '.jpeg', '.webp']
const missing = []

const walk = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const fullPath = path.join(directory, entry.name)
        if (entry.isDirectory()) {
            walk(fullPath)
        } else if (/\.(js|jsx|mjs|cjs)$/.test(entry.name)) {
            const source = fs.readFileSync(fullPath, 'utf8')
            const patterns = [/from\s+['"]([^'"]+)['"]/g, /import\s+['"]([^'"]+)['"]/g]

            for (const pattern of patterns) {
                let match
                while ((match = pattern.exec(source)) !== null) {
                    const specifier = match[1]
                    if (!specifier.startsWith('.')) continue

                    const basePath = path.resolve(path.dirname(fullPath), specifier)
                    let resolved = fs.existsSync(basePath)

                    if (!resolved) {
                        resolved = extensions.some((extension) =>
                            fs.existsSync(`${basePath}${extension}`)
                        )
                    }

                    if (!resolved && fs.existsSync(basePath) && fs.statSync(basePath).isDirectory()) {
                        resolved = extensions.some((extension) =>
                            fs.existsSync(path.join(basePath, `index${extension}`))
                        )
                    }

                    if (!resolved) {
                        missing.push({
                            source: path.relative(repositoryRoot, fullPath),
                            specifier
                        })
                    }
                }
            }
        }
    }
}

for (const root of roots) {
    if (fs.existsSync(root)) walk(root)
}

if (missing.length) {
    console.error(JSON.stringify(missing, null, 2))
    process.exit(1)
}

console.log('All relative imports resolve.')
