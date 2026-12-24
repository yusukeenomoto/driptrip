import { cpSync, copyFileSync } from 'node:fs'

cpSync('src', 'dist', { recursive: true })
copyFileSync('node_modules/p5/lib/p5.min.js', 'dist/p5.min.js')
copyFileSync('node_modules/p5/license.txt', 'dist/p5-license.txt')
