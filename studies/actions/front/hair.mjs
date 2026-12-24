import {compare} from './compare.mjs'
import {fileURLToPath} from 'node:url'
await compare('70b32f2293aca6a011bbda1384782f3a07132acf',['celebrate','rest','peace'],
  fileURLToPath(new URL('hair.gif',import.meta.url)))
