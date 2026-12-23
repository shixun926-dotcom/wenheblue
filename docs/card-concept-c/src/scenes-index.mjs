import { JAVA } from './scenes-java.mjs'
import { MYSQL } from './scenes-mysql.mjs'
import { SPRING } from './scenes-spring.mjs'
import { REDIS } from './scenes-redis.mjs'
import { COMMON } from './scenes-common.mjs'
export const SCENES = { ...JAVA, ...MYSQL, ...SPRING, ...REDIS, ...COMMON }
