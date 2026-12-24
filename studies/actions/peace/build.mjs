import {build} from '../front/export.mjs'
import * as action from './motion.mjs'
await build(action,new URL('.',import.meta.url))
