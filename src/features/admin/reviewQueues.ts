import type { ReviewPost } from '../../../server/contracts.ts'

type QueuePost = Pick<ReviewPost, 'category' | 'learningId' | 'institutional' | 'status' | 'feedVisible'>

export function isAchievementPost(post: Pick<ReviewPost, 'category' | 'learningId'>) {
  return post.category === 'achievement' || post.learningId !== undefined
}

/** Los logros estructurados ya están incluidos en learningPending: no contarlos dos veces. */
export function reviewQueueCounts(posts: readonly QueuePost[], learningPending: number) {
  const pending = posts.filter(post => !post.institutional && post.feedVisible !== false && post.status === 'pendiente')
  return {
    publications: pending.filter(post => !isAchievementPost(post)).length,
    achievements: learningPending + pending.filter(post => isAchievementPost(post) && post.learningId === undefined).length,
  }
}
