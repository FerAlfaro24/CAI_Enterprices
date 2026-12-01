import type { GalleryItem, GalleryReview, GalleryUpload, ContactInquiry, ContactReceipt, ContactSubmission, ContactStatus, StudentNotice, CatalogGroup, CommunityControls, PublicCatalog, ActivationInvitation, GoogleState, GroupMember, LocalRequest, LocalStudent, LocalUser, OwnPost, PublicationDecision, PublicationDraft, PublishedPost, Receipt, RequestDecision, ReviewPost, StudentUser, Submission } from '../../../server/contracts'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}

export const adminRecoveryApi = {
  request: (email: string) => call<{message:string}>('/admin-recovery/request','POST',{email}),
  reset: (token: string,password: string,confirm: string) => call('/admin-recovery/reset','POST',{token,password,confirm}),
}

export type { StudentProfile, StudentProfileDraft } from '../../../server/contracts'
export type { AdminAccount } from '../../../server/contracts'
export type { StudentRecord,StudentRecordDraft,StudentRecordSnapshot } from '../../../server/contracts'
export const studentRecordApi={
  get:(id:string)=>call<{record:import('../../../server/contracts').StudentRecord}>(`/students/${id}/record`),
  correct:(id:string,draft:import('../../../server/contracts').StudentRecordDraft,key:string)=>call(`/students/${id}/record`,'PATCH',draft,{'Idempotency-Key':key}),
}
export const adminTeamApi={
  list:()=>call<{accounts:import('../../../server/contracts').AdminAccount[]}>('/admin-team'),
  create:(name:string,email:string,currentPassword:string,key:string)=>call('/admin-team','POST',{name,email,currentPassword,confirmed:true},{'Idempotency-Key':key}),
  invite:(account:import('../../../server/contracts').AdminAccount,currentPassword:string)=>call<ActivationInvitation>(`/admin-team/${account.id}/invitation`,'POST',{revision:account.revision,currentPassword,confirmed:true}),
  status:(account:import('../../../server/contracts').AdminAccount,active:boolean,currentPassword:string)=>call(`/admin-team/${account.id}`,'PATCH',{revision:account.revision,active,currentPassword,confirmed:true}),
  activate:(token:string,password:string,confirm:string)=>call('/admin-activation','POST',{token,password,confirm}),
}

async function call<T>(path: string, method = 'GET', body?: unknown, headers?: Record<string, string>): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api/local${path}`, {
      method, credentials: 'same-origin', headers: body === undefined ? headers : { 'Content-Type': 'application/json', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(15_000),
    })
  } catch { throw new ApiError(0, 'No pudimos conectar. Comprueba que el servicio local esté encendido y vuelve a intentarlo.') }
  let data: unknown
  try { data = await response.json() }
  catch { throw new ApiError(response.status, 'El servicio local no está disponible. Vuelve a intentarlo.') }
  if (!response.ok) throw new ApiError(response.status, (data as { error?: string }).error ?? 'No se pudo completar la operación.')
  return data as T
}

export type { ChallengeSnapshot, DailyQuestion, ChallengeBankItem, ChallengeDefinition, ChallengeSchedule, ChallengeHistory } from '../../../server/contracts'
export type ChallengeCalendar={day:string;timeZone:string;today:string;items:import('../../../server/contracts').ChallengeSchedule[];controls:{enabled:boolean;revision:number}}
export const challengesApi={
 today:()=>call<import('../../../server/contracts').ChallengeSnapshot>('/student/challenges'),
 answer:(question:{id:string;revision:number},answerIndex:number,key:string)=>call(`/student/challenges/${question.id}/answer`,'POST',{revision:question.revision,answerIndex},{'Idempotency-Key':key}),
 history:(before=0)=>call<import('../../../server/contracts').ChallengeHistory>(`/student/challenges/history?before=${before}`),
 bank:()=>call<{items:import('../../../server/contracts').ChallengeBankItem[]}>('/challenges/bank'),
 calendar:(day:string,groupId:number)=>call<ChallengeCalendar>(`/challenges/calendar?day=${encodeURIComponent(day)}&groupId=${groupId}`),
 controls:()=>call<{enabled:boolean;revision:number}>('/challenges/controls'),
 configure:(controls:{enabled:boolean;revision:number})=>call('/challenges/controls','PATCH',controls),
 saveBank:(item:import('../../../server/contracts').ChallengeBankItem|null,question:Omit<import('../../../server/contracts').ChallengeDefinition,'id'>,status:import('../../../server/contracts').ChallengeBankItem['status'],key:string)=>call<{item:import('../../../server/contracts').ChallengeBankItem}>('/challenges/bank'+(item?'/'+item.id:''),item?'PATCH':'POST',{question,status,...(item?{revision:item.revision}:{})},{'Idempotency-Key':key}),
 schedule:(item:import('../../../server/contracts').ChallengeSchedule,groupId:number,bankId:string,state:'published'|'archived')=>call<ChallengeCalendar>('/challenges/calendar','POST',{day:item.day,groupId,slot:item.slot,revision:item.revision,bankId,state}),
}
export type { BadgeSpec,EarnedBadge,BadgeApplication,BadgeSnapshot,BadgeReview,BadgeGrantReview,BadgeAudit,BadgeApplicationPage } from '../../../server/contracts'
export const badgesApi={
 snapshot:()=>call<import('../../../server/contracts').BadgeSnapshot>('/student/badges'),
 requests:(before=0)=>call<import('../../../server/contracts').BadgeApplicationPage>(`/student/badge-requests?before=${before}`),
 apply:(badgeId:string,description:string,key:string)=>call('/student/badge-requests','POST',{badgeId,description},{'Idempotency-Key':key}),
 withdraw:(item:import('../../../server/contracts').BadgeApplication)=>call(`/student/badge-requests/${item.id}/withdraw`,'POST',{revision:item.revision,confirmed:true}),
 detail:(id:string)=>call<{request:import('../../../server/contracts').BadgeApplication;history:import('../../../server/contracts').BadgeAudit[]}>(`/student/badge-requests/${id}`),
 grantDetail:(id:string)=>call<{grant:import('../../../server/contracts').EarnedBadge;history:import('../../../server/contracts').BadgeAudit[]}>(`/student/badges/${id}`),
 counts:()=>call<{counts:Record<import('../../../server/contracts').BadgeApplication['status'],number>;learningPending:number;legacyPending:number}>('/badge-counts'),
 reviews:(status:string,before=0)=>call<{items:import('../../../server/contracts').BadgeReview[];nextCursor:number|null;counts:Record<import('../../../server/contracts').BadgeApplication['status'],number>}>(`/badge-requests?status=${status}&before=${before}`),
 reviewDetail:(id:string)=>call<{request:import('../../../server/contracts').BadgeReview;history:import('../../../server/contracts').BadgeAudit[]}>(`/badge-requests/${id}`),
 decide:(item:import('../../../server/contracts').BadgeReview,decision:'approve'|'reject',reason:string)=>call(`/badge-requests/${item.id}/${decision}`,'POST',{revision:item.revision,reason,confirmed:true}),
 grants:(before=0)=>call<{items:import('../../../server/contracts').BadgeGrantReview[];nextCursor:number|null}>(`/badge-grants?before=${before}`),
 adminGrant:(id:string)=>call<{grant:import('../../../server/contracts').BadgeGrantReview;history:import('../../../server/contracts').BadgeAudit[]}>(`/badge-grants/${id}`),
 award:(studentId:string,badgeId:string,reason:string,key:string)=>call('/badge-grants','POST',{studentId,badgeId,reason,confirmed:true},{'Idempotency-Key':key}),
 correct:(item:import('../../../server/contracts').BadgeGrantReview,status:'active'|'revoked',reason:string)=>call(`/badge-grants/${item.id}`,'PATCH',{revision:item.revision,status,reason,confirmed:true}),
}
export const catalogApi = { get: () => call<PublicCatalog>('/catalog') }

export const commentsApi = {
  list:(postId:string,before=0)=>call<import('../../../server/contracts').CommentPage<import('../../../server/contracts').PublicComment>&{commentsOpen:boolean}>(`/student/posts/${postId}/comments?before=${before}`),
  mine:(postId:string,before=0)=>call<import('../../../server/contracts').CommentPage<import('../../../server/contracts').OwnComment>>(`/student/posts/${postId}/comments/mine?before=${before}`),
  create:(postId:string,body:string,key:string)=>call<{comment:import('../../../server/contracts').OwnComment}>(`/student/posts/${postId}/comments`,'POST',{body},{'Idempotency-Key':key}),
  withdraw:(comment:Pick<import('../../../server/contracts').OwnComment,'id'|'revision'>)=>call(`/student/comments/${comment.id}/withdraw`,'POST',{revision:comment.revision,confirmed:true}),
  counts:()=>call<{counts:import('../../../server/contracts').CommentCounts}>('/comment-counts'),
  reviews:(status:import('../../../server/contracts').CommentStatus,before=0)=>call<import('../../../server/contracts').CommentPage<import('../../../server/contracts').CommentReview>&{counts:import('../../../server/contracts').CommentCounts}>(`/comments?status=${status}&before=${before}`),
  detail:(id:string)=>call<{comment:import('../../../server/contracts').CommentReview;history:import('../../../server/contracts').CommentHistory[]}>(`/comments/${id}`),
  decide:(comment:import('../../../server/contracts').CommentReview,decision:'approve'|'reject'|'undo'|'withdraw',reason:string)=>call(`/comments/${comment.id}/${decision}`,'POST',{revision:comment.revision,reason,confirmed:true}),
  configure:(post:{id:string;revision:number},open:boolean)=>call(`/posts/${post.id}/comments`,'PATCH',{revision:post.revision,open}),
}

export const localApi = {
  configuration: () => call<{ groups: CatalogGroup[]; settings: CommunityControls }>('/configuration'),
  saveControls: (settings: CommunityControls) => call('/configuration', 'PATCH', settings),
  createGroup: (program: string, name: string) => call('/groups', 'POST', { program, name }),
  groupStatus: (group: CatalogGroup, active: boolean) => call(`/groups/${group.id}`, 'PATCH', { revision: group.revision, active }),
  assignStudent: (student: LocalStudent, program: string, group: string, confirmed: boolean) => call(`/students/${student.id}/assignment`, 'PATCH', { revision: student.revision, program, group, confirmed }),
  session: () => call<{ user: LocalUser | null }>('/auth/session'),
  login: (email: string, password: string) => call<{ user: LocalUser }>('/auth/login', 'POST', { email, password }),
  logout: () => call('/auth/logout', 'POST', {}),
  changePassword: (currentPassword: string, password: string, confirm: string) => call('/auth/password', 'POST', { currentPassword, password, confirm }),
  requests: () => call<{ requests: LocalRequest[] }>('/requests'),
  students: () => call<{ students: LocalStudent[] }>('/students'),
  submit: (submission: Submission | import('../../../server/contracts').SchoolRegistration, key: string) => call<Receipt>('/requests', 'POST', submission, { 'Idempotency-Key': key }),
  decide: (request: LocalRequest, decision: RequestDecision, reference?: string) => call(`/requests/${request.id}/${decision}`, 'POST', { revision: request.revision, reference }),
  studentStatus: (student: LocalStudent, status: 'activo' | 'suspendido') => call(`/students/${student.id}`, 'PATCH', { revision: student.revision, status }),
  invite: (student: LocalStudent) => call<ActivationInvitation>(`/students/${student.id}/invitation`, 'POST', { revision: student.revision }),
  posts: () => call<{ posts: ReviewPost[] }>('/posts'),
  moderate: (post: ReviewPost, decision: PublicationDecision, reason?: string, confirmed?: boolean) => call(`/posts/${post.id}/${decision}`, 'POST', { revision: post.revision, reason, confirmed }),
}

export const galleryApi = {
  importOfficial: () => call<{added:number;retained:number}>('/gallery/official/import','POST',{confirmed:true}),
  list: () => call<{images: GalleryReview[]}>('/gallery'),
  upload: (draft: GalleryUpload, key: string) => call<{image: GalleryReview}>('/gallery','POST',draft,{'Idempotency-Key':key}),
  withdraw: (image: GalleryReview) => call(`/gallery/${image.id}/withdraw`,'POST',{revision:image.revision,confirmed:true}),
}

export const contactApi = {
  submit: (submission: ContactSubmission, key: string) => call<ContactReceipt>('/contact', 'POST', submission, {'Idempotency-Key':key}),
  list: () => call<{ contacts: ContactInquiry[] }>('/contacts'),
  update: (contact: ContactInquiry, status: ContactStatus, note: string) => call(`/contacts/${contact.id}`, 'PATCH', {revision:contact.revision,status,note}),
}

async function noticeBatches(path:string,ids:number[],confirmation=false) {
  for(let offset=0;offset<ids.length;offset+=500)await call(path,'POST',{ids:ids.slice(offset,offset+500),...(confirmation?{confirmed:true}:{})})
}
export const studentApi = {
  welcomes:()=>call<{sent:string[]}>('/student/welcomes'),
  welcome:(memberId:string)=>call<{sent:boolean}>(`/student/members/${encodeURIComponent(memberId)}/welcome`,'POST',{}),
  react: (postId: string, reaction: import('../../../server/contracts').ReactionKind | null, revision: number, key: string) => call(`/student/posts/${postId}/reaction`, 'PATCH', { reaction, revision }, { 'Idempotency-Key': key }),
  profile: () => call<{ profile: import('../../../server/contracts').StudentProfile }>('/student/profile'),
  updateProfile: (draft: import('../../../server/contracts').StudentProfileDraft) => call<{ profile: import('../../../server/contracts').StudentProfile }>('/student/profile', 'PATCH', draft),
  gallery: () => call<{images: GalleryItem[]}>('/student/gallery'),
  notices: () => call<{ notices: StudentNotice[] }>('/student/notices'),
  seen: (id: number) => call(`/student/notices/${id}/seen`, 'POST', {}),
  archiveViewedNotices:(ids:number[])=>noticeBatches('/student/notices/archive-viewed',ids),
  dismissNotices:(ids:number[])=>noticeBatches('/student/notices/dismiss-history',ids,true),
  requestRecovery: (email: string) => call<{message: string}>('/recovery/request', 'POST', { email }),
  resetPassword: (token: string, password: string, confirm: string) => call('/recovery/reset', 'POST', { token, password, confirm }),
  activate: (token: string, password: string, confirm: string) => call('/activation', 'POST', { token, password, confirm }),
  session: () => call<{ user: StudentUser | null }>('/student/session'),
  login: (email: string, password: string) => call<{ user: StudentUser }>('/student/login', 'POST', { email, password }),
  logout: () => call('/student/logout', 'POST', {}),
  me: () => call<{ user: StudentUser }>('/student/me'),
  group: () => call<{ members: GroupMember[] }>('/student/group'),
  classmates: () => call<{ members: import('../../../server/contracts').Classmate[] }>('/student/classmates'),
  posts: () => call<{ demonstration?:boolean; posts: PublishedPost[]; mine: OwnPost[] }>('/student/posts'),
  createPost: (draft: PublicationDraft, key: string) => call<{ post: OwnPost }>('/student/posts', 'POST', draft, { 'Idempotency-Key': key }),
  withdrawPost: (post: Pick<OwnPost, 'id' | 'revision'>) => call(`/student/posts/${post.id}/withdraw`, 'POST', { revision: post.revision }),
}

export type LocalNotice = { id: number; subject: string; message: string; kind: string; recipient: string; createdAt: string; acknowledged: number }
export const noticeApi = {
  list: () => call<{notices: LocalNotice[]}>('/notices'),
  acknowledge: (id: number) => call(`/notices/${id}/acknowledge`, 'POST', {}),
  preview: (id: number) => call<ActivationInvitation>(`/notices/${id}/preview`, 'POST', {}),
}

export const googleApi = {
  account: () => call<{enabled:boolean;linked:boolean}>('/student/google'),
  link: (credential:string) => call<{destination:string}>('/student/google/link','POST',{credential}),
  config: () => call<{ enabled: boolean; clientId: string | null }>('/google/config'),
  challenge: () => call<{ clientId: string; nonce: string }>('/google/challenge', 'POST', {}),
  signIn: (credential: string) => call<{ destination: string }>('/google/signin', 'POST', { credential }),
  session: () => call<GoogleState>('/google/session'),
  submit: (submission: Submission | import('../../../server/contracts').SchoolRegistration, key: string) => call<Receipt>('/google/profile', 'POST', submission, { 'Idempotency-Key': key }),
  createPassword: (password: string, confirm: string) => call<{destination:string}>('/google/password', 'POST', {password,confirm}),
  enter: () => call<{ destination: string }>('/google/continue', 'POST', {}),
  logout: () => call('/google/logout', 'POST', {}),
}

export type { GalleryItem, GalleryReview, GalleryUpload, ContactInquiry, ContactReceipt, ContactSubmission, ContactStatus, StudentNotice, CatalogGroup, CommunityControls, PublicCatalog, ActivationInvitation, GroupMember, LocalRequest, LocalStudent, LocalUser, OwnPost, PublicationDecision, PublicationDraft, PublishedPost, RequestDecision, ReviewPost, StudentUser, Submission }

export const institutionalApi={
 setFeedVisibility:(post:ReviewPost,feedVisible:boolean)=>call(`/institutional-posts/${post.id}`,'PATCH',{revision:post.revision,confirmed:true,withdraw:false,highlighted:false,expiresAt:post.expiresAt??null,feedVisible}),
 list:()=>call<{posts:ReviewPost[]}>('/institutional-posts'),
 create:(draft:import('../../../server/contracts').InstitutionalDraft,key:string)=>call<{id:number}>('/institutional-posts','POST',draft,{'Idempotency-Key':key}),
 update:(post:ReviewPost,withdraw=false,reason?:string)=>call(`/institutional-posts/${post.id}`,'PATCH',{revision:post.revision,confirmed:true,withdraw,highlighted:withdraw?false:post.kind==='notice',expiresAt:post.expiresAt??null,...(reason?{reason}:{})}),
}


export const learningApi={
  collection:(query:import('../../../server/contracts').LearningCollectionQuery,before=0)=>call<import('../../../server/contracts').LearningCollectionPage>('/student/achievements?'+new URLSearchParams({...query,collection:'1',before:String(before)})),
  recommendation:(id:string)=>call<import('../../../server/contracts').LearningRecommendation>(`/student/learning-saved/${id}`),
  discover:(before=0)=>call<{items:import('../../../server/contracts').LearningRecommendation[];nextCursor:number|null}>(`/student/learning-discover?before=${before}`),
  saved:(before=0,category='all')=>call<{items:import('../../../server/contracts').SavedLearning[];nextCursor:number|null}>(`/student/learning-saved?before=${before}&category=${encodeURIComponent(category)}`),
  interest:(id:string,saved:boolean)=>call<{saved:boolean}>(`/student/learning-saved/${id}`,'PATCH',{saved}),
  prefill:(id:string)=>call<import('../../../server/contracts').LearningPrefill>(`/student/learning-saved/${id}/prefill`),
  mine:(before=0)=>call<import('../../../server/contracts').LearningPage>(`/student/achievements?before=${before}`),
  save:(id:number|null,draft:import('../../../server/contracts').LearningDraft,key:string,revision?:number)=>call<{item:import('../../../server/contracts').LearningAchievement}>('/student/achievements'+(id?'/'+id:''),id?'PATCH':'POST',{...draft,...(id?{revision}:{})},{'Idempotency-Key':key}),
  submit:(item:{id:number;revision:number},share:boolean)=>call(`/student/achievements/${item.id}/submit`,'POST',{revision:item.revision,share,confirmed:true}),
  cancel:(item:{id:number;revision:number})=>call(`/student/achievements/${item.id}/cancel`,'POST',{revision:item.revision}),
  reviews:(before=0)=>call<{items:import('../../../server/contracts').LearningReview[];nextCursor:number|null}>(`/achievements/reviews?before=${before}`),
  decide:(item:{id:number;revision:number},decision:'approve'|'reject',reason:string)=>call(`/achievements/${item.id}/review`,'POST',{revision:item.revision,decision,reason,confirmed:true}),
  profile:(id:string,before=0)=>call<import('../../../server/contracts').SocialProfile>(`/student/members/${encodeURIComponent(id)}?before=${before}`),
}


export type {StudentRestriction,ModerationAuthor,CommunityModerationPost,CommunityModerationComment,CommunityModerationAction} from '../../../server/contracts'
export const communityModerationApi={
 posts:(before=0)=>call<{items:import('../../../server/contracts').CommunityModerationPost[];nextCursor:number|null}>(`/community/posts?before=${before}`),
 comments:(id:string,before=0)=>call<{items:import('../../../server/contracts').CommunityModerationComment[];nextCursor:number|null}>(`/community/posts/${id}/comments?before=${before}`),
 restrictions:(history=false,before=0)=>call<{items:import('../../../server/contracts').StudentRestriction[];nextCursor:number|null}>(`/community/restrictions?view=${history?'history':'active'}&before=${before}`),
 apply:(author:import('../../../server/contracts').ModerationAuthor,comment:import('../../../server/contracts').CommunityModerationComment|undefined,data:import('../../../server/contracts').CommunityModerationAction,key:string)=>call(`/community/students/${author.studentId}${comment?'/comments/'+comment.id:''}/moderate`,'POST',data,{'Idempotency-Key':key}),
 revoke:(item:import('../../../server/contracts').StudentRestriction,reason:string)=>call(`/community/restrictions/${item.id}/revoke`,'POST',{revision:item.revision,reason,confirmed:true}),
}

export const accountEmailApi = {
 config: () => call<{enabled:boolean;adminEnabled:boolean}>('/delivery/config'),
 status: (id:string) => call<{enabled:boolean;delivery:import('../../../server/contracts').AccountEmailStatus|null}>(`/students/${id}/access-email`),
 resend: (student:LocalStudent) => call<{enabled:boolean;delivery:import('../../../server/contracts').AccountEmailStatus|null}>(`/students/${student.id}/access-email`,'POST',{revision:student.revision}),
}

export const leaderboardsApi = { get: () => call<import('../../../server/contracts').LeaderboardsSnapshot>('/student/leaderboards') }
