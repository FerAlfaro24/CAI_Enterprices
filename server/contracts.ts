export type RequestStatus = 'pendiente' | 'aprobada' | 'rechazada'

export type CatalogGroup = { id: number; program: string; name: string; active: boolean; revision: number }
export type CommunityControls = { registrationOpen: boolean; submissionsOpen: boolean; reactionsOpen: boolean; commentsOpen: boolean; revision: number }
export type PublicCatalog = { groups: Pick<CatalogGroup, 'id' | 'program' | 'name'>[]; settings: Omit<CommunityControls, 'revision'> }
export type ContactSubmission = { name: string; contact: string; program: string; consent: true }
export type ContactStatus = 'nueva' | 'seguimiento' | 'atendida'
export type ContactInquiry = ContactSubmission & { id: string; status: ContactStatus; note: string; revision: number; createdAt: string; updatedAt: string }
export type ContactReceipt = { id: string; createdAt: string }
export type StudentNotice = { id: number; subject: string; message: string; kind: string; createdAt: string; read: boolean; important: boolean }
export const galleryCategories = { activities: 'Actividades', achievements: 'Logros', events: 'Eventos', backstage: 'Detrás de cámaras' } as const
export const galleryLimits = { uploadBytes: 3 * 1024 * 1024, inputPixels: 12_000_000, outputSide: 1600, totalBytes: 128 * 1024 * 1024 } as const
export type GalleryItem = { album?:{id:string;title:string;description:string;createdAt:string}; publication?: {id:string;title:string;description:string;createdAt:string}; id: string; title: string; description: string; category: keyof typeof galleryCategories; alt: string; width: number; height: number; byteSize: number; createdAt: string; imagePath: string }
export type GalleryReview = GalleryItem & { linkedPostId?:string; audience: 'group' | 'community'; program: string; group: string; authorizationReference: string; revision: number; status: 'publicada' | 'retirada' | 'borrador' }
export type GalleryUpload = { title: string; description: string; category: keyof typeof galleryCategories; alt: string; audience?: 'group' | 'community'; draft?:boolean; program: string; group: string; authorizationReference: string; confirmed: boolean; imageBase64: string }

export interface Submission {
  className?: import('../shared/school-classes.ts').SchoolClass
  firstName: string
  lastName: string
  birthDate: string
  email: string
  filledBy: 'alumno' | 'tutor'
  program: string
  group: string
  studentCode?: string
  displayName: string
  avatarColor: string
  visibility: 'privado' | 'comunidad'
  message: string
  guardian?: { name: string; relationship: string; contact: string }
  guardianConsent: boolean
  acceptRules: boolean
  acceptPrivacy: boolean
}

export type SchoolRegistration = Omit<Submission, 'filledBy' | 'program' | 'group' | 'studentCode' | 'guardian' | 'guardianConsent' | 'className'> & {
  className: import('../shared/school-classes.ts').SchoolClass
}

export interface LocalRequest {
  id: string
  name: string
  program: string
  ageGroup: 'menor' | 'adulto'
  guardianConsent?: 'pendiente' | 'recibida'
  source: 'Formulario web'
  signInMethod: 'google' | 'password'
  submittedAt: string
  message: string
  status: RequestStatus
  revision: number
  applicant: {
    filledBy: 'alumno' | 'tutor'
    email: string
    age: number
    group: string
    studentCode?: string
    displayName: string
    avatarColor: string
    visibility: 'privado' | 'comunidad'
    guardian?: Submission['guardian']
  }
}

export interface LocalStudent {
  id: string
  name: string
  program: string
  group: string
  ageGroup: 'menor' | 'adulto'
  guardianConsent?: 'pendiente' | 'recibida'
  joinedAt: string
  visibility: 'privado' | 'comunidad'
  status: 'activo' | 'suspendido'
  revision: number
  accountStatus: 'pendiente' | 'activada'
  restriction?: {id:number;reason:string;expiresAt:string|null}
}

export type StudentUser = {
  id: string; publicId: string; role: 'student'; name: string; displayName: string
  program: string; group: string; avatarColor: string
  avatarPath?: string; coverPath?: string
}
export type GroupMember = { id: string; displayName: string; avatarColor: string; joinedAt?: string; avatarPath?: string; coverPath?: string }
/** Directorio de inscripción: solo la clase, sin expediente ni contactos de compañeros. */
export type Classmate = GroupMember & { className: import('../shared/school-classes.ts').SchoolClass | null }
export type StudentProfile = {
  displayName: string; avatarColor: string; revision: number; nameOptions: string[] | null
  avatarPath?: string; coverPath?: string
}
export type StudentProfileDraft = Pick<StudentProfile, 'displayName' | 'avatarColor' | 'revision'> & { avatar?: string | null; cover?: string | null }
export type ActivationInvitation = { path: string; expiresAt: string }
export type AdminAccount = { id:number; name:string; email:string; active:boolean; activated:boolean; revision:number }
export type StudentRecordValues = {
  firstName:string; lastName:string; birthDate:string; studentCode:string; guardian:Submission['guardian']|null
}
export type StudentRecordSnapshot = StudentRecordValues & {displayName:string;visibility:Submission['visibility'];consentReference:string|null}
export type StudentRecord = StudentRecordSnapshot & {
  id:string;revision:number;email:string;guardianRequired?:boolean;
  history:{id:number;actor:string;createdAt:string;reason:string;fields:string[];before:StudentRecordSnapshot;after:StudentRecordSnapshot}[]
}
export type StudentRecordDraft = StudentRecordValues & {revision:number;reason:string;consentReference:string;currentPassword:string;confirmed:boolean}

export type RequestDecision = 'approve' | 'reject' | 'undo' | 'consent'
export type LocalUser = { id: number; name: string; role: 'admin' }
export type Receipt = { id: string; submittedAt: string; status: 'pendiente'; receiptEmail?: 'disabled' | AccountEmailStatus['state'] }

export type GoogleState =
  | { status: 'anonymous' }
  | { status: 'profile'; email: string }
  | { status: 'pending' | 'approved' | 'password-required' | 'rejected' | 'suspended'; requestId: string; receiptEmail?: Receipt['receiptEmail'] }

export const publicationLimits = { titleMin: 4, titleMax: 100, bodyMin: 10, bodyMax: 1200 } as const
export const publicationCategories = { achievement: 'Logro', experience: 'Experiencia' } as const
export type PublicationDraft = { title: string; body: string; category: keyof typeof publicationCategories;badgeGrantId?:string }
export type PublicationStatus = 'pendiente' | 'publicada' | 'rechazada' | 'retirada'
export type PublicationDecision = 'approve' | 'reject' | 'undo' | 'withdraw'
export const reactionKinds = ['love', 'wellDone', 'congrats', 'amazing', 'funny'] as const
export type ReactionKind = typeof reactionKinds[number]
export type ReactionSummary = { counts: Record<ReactionKind, number>; myReaction: ReactionKind | null; revision: number }
export type PublishedPost = PublicationDraft & {
  learningId?: number
  learningCard?: LearningCardData
  commentPreviews?: PublicComment[]
  institutional?:boolean; kind?:'story'|'notice'|'album'; audience?:'group'|'community'; highlighted?:boolean; expiresAt?:string|null; photos?:GalleryItem[]; showInGallery?:boolean; feedVisible?:boolean;
  recognition?:{badgeId:string;title:string;awardedAt:string}
  id: string; author: GroupMember; createdAt: string; publishedAt: string | null; engagement?: ReactionSummary; commentCount?:number; commentsOpen?:boolean
}
export type OwnPost = PublishedPost & { status: PublicationStatus; revision: number; reason: string | null }
export type ReviewPost = OwnPost & { studentId: string; studentName: string; program: string; group: string; authorActive: boolean; authorIsMinor: boolean }

export type CommentStatus = 'pendiente' | 'publicado' | 'rechazado' | 'retirado'
export type PublicComment = { id:string;body:string;author:GroupMember;createdAt:string;ownRevision?:number }
export type OwnComment = PublicComment & { status:CommentStatus;revision:number;reason:string|null }
export type CommentPage<T> = { items:T[];nextCursor:number|null }
export type CommentCounts = Record<CommentStatus,number>
export type CommentReview = OwnComment & {
  authorActive:boolean;
  publication:{id:string;title:string;status:PublicationStatus;program:string;group:string;revision:number;commentsOpen:boolean}
}
export type CommentHistory = { action:string;reason:string|null;actor:string;createdAt:string }

export type ChallengeLane='grammar'|'words'|'everyday'
export type ChallengeKind='complete'|'choose'|'meaning'|'reply'|'order'
export type ChallengeDefinition={id:string;lane:ChallengeLane;topic:string;kind:ChallengeKind;instruction:string;question:string;options:string[];correctIndex:number;explanation:string;example:string}
export type ChallengeBankItem=ChallengeDefinition&{revision:number;status:'draft'|'ready'|'archived';source:'base'|'custom'}
export type ChallengeResult={answerIndex:number;correct:boolean;points:number;createdAt:string;correctIndex:number;explanation:string;example:string}
export type DailyQuestion={id:string;revision:number;day:string;slot:number;topic:string;kind:ChallengeKind;instruction:string;question:string;options:string[];attempt:ChallengeResult|null;previousGroup:boolean}
export type ChallengeProgress={points:number;answered:number;correct:number;participatedDays:number;completedDays:number;currentStreak:number;longestStreak:number;todayAnswered:number}
export type LeaderboardPeriod = 'week' | 'month' | 'global'
export type LeaderboardEntry = { rank: number; points: number; tied: boolean; member: GroupMember }
export type LeaderboardWindow = { period: LeaderboardPeriod; startDay: string | null; endDay: string | null; participants: number; entries: LeaderboardEntry[]; me: { rank: number | null; points: number } }
export type LeaderboardsSnapshot = { day: string; timeZone: string; serverTime: string; week: LeaderboardWindow; month: LeaderboardWindow; global: LeaderboardWindow }
export type ChallengeSnapshot={day:string;timeZone:string;serverTime:string;nextRefreshAt:string;enabled:boolean;items:DailyQuestion[];progress:ChallengeProgress;needsGroup:boolean}
export type ChallengeSchedule={id:string;day:string;slot:number;program:string;group:string;revision:number;state:'published'|'archived';question:ChallengeDefinition;source:'automatic'|'scheduled';attempts:number}
export type ChallengeHistory={items:DailyQuestion[];nextCursor:number|null}
export type BadgeSpec={id:string;title:string;description:string;symbol:string;tone:'blue'|'yellow'|'mint'|'purple'|'peach';category:'retos'|'aventuras'|'comunidad';mode:'automatic'|'review';availability:'active'|'institutional'}
export type EarnedBadge={id:string;badge:BadgeSpec;source:'automatic'|'cai';condition:string;awardedAt:string;status:'active'|'revoked';revision:number;reason:string|null}
export type BadgeApplication={id:string;badgeId:string;description:string;status:'pending'|'approved'|'rejected'|'withdrawn';revision:number;createdAt:string;reason:string|null}
export type BadgeApplicationPage={items:BadgeApplication[];nextCursor:number|null}
export type BadgeSnapshot={catalog:(BadgeSpec&{progress:number;target:number})[];grants:EarnedBadge[];requests:BadgeApplicationPage;pendingBadgeIds:string[]}
export type BadgeReview=BadgeApplication&{studentId:string;studentName:string;program:string;group:string;active:boolean;badgeTitle:string}
export type BadgeGrantReview=EarnedBadge&{studentId:string;studentName:string;program:string;group:string;active:boolean}
export type BadgeAudit={action:string;reason:string|null;actor:string;createdAt:string}

export type InstitutionalDraft = {title:string;body:string;kind:'story'|'notice'|'album';audience:'group'|'community';program:string;group:string;imageIds:string[];showInGallery:boolean;highlighted:boolean;expiresAt:string|null;confirmed:boolean;feedVisible?:boolean}


export type LearningCategory = 'reading' | 'screen' | 'music'
export type LearningDetails = {
  creator?: string; recommendation?: string; practiceModes?: string[];
  readingAmount?: string; favoriteQuote?: string;
  screenType?: 'movie' | 'series'; season?: string; episode?: string;
  watchScope?: string; audioLanguage?: string; subtitlesLanguage?: string;
}
export type LearningCardData = {
  category: LearningCategory; title: string; practice: string; expression: string;
  example?: string;
  details: LearningDetails;
}
export type LearningRecommendation = { post: PublishedPost; interested: number; saved: boolean }
export type SavedLearning = { publicationId: string; savedAt: string; recommendation: LearningRecommendation | null }
export type LearningPrefill = { publicationId: string; category: LearningCategory; title: string; details: LearningDetails; images: LearningImage[] }
export type LearningDraft = {
  category: LearningCategory; title: string; practice: string; expression: string; example: string;
  details?: LearningDetails; originPublicationId?: string;
  state: 'draft' | 'completed'; images: ({ id: string } | { data: string } | { sourceImageId: string })[];
}
export type LearningImage = { id: string; imagePath: string; width: number; height: number }
export type LearningAchievement = Omit<LearningDraft, 'images'> & {
  id: number; revision: number; review: 'none' | 'pending' | 'approved' | 'changes';
  reason: string | null; createdAt: string; validatedAt: string | null; images: LearningImage[];
  publication: { id: string; status: PublicationStatus; revision: number } | null;
}
export type LearningCollectionQuery = {q:string;category:'all'|LearningCategory;status:'all'|'private'|'published'|'draft';sort:'recent'|'oldest'}
export type LearningCollectionPage = LearningPage & {counts:Record<'all'|LearningCategory,number>;filteredTotal:number}
export type LearningPage = { items: LearningAchievement[]; nextCursor: number | null }
export type LearningReview = LearningAchievement & { studentName: string; studentId: string }
export type SocialProfile = {
  member: GroupMember; posts: PublishedPost[]; nextCursor: number | null;
  badges: { id: string; badge: BadgeSpec; awardedAt: string }[];
}


export type StudentRestriction = {
 id:number;studentId:string;studentName:string;reason:string;createdAt:string;expiresAt:string|null;endedAt:string|null;
 status:'active'|'expired'|'revoked';revision:number
}
export type ModerationAuthor = {studentId:string;displayName:string;studentRevision:number;restriction:StudentRestriction|null}
export type CommunityModerationPost = PublishedPost & {moderation:ModerationAuthor|null}
export type CommunityModerationComment = PublicComment & {revision:number;moderation:ModerationAuthor}
export type CommunityModerationAction = {studentRevision:number;commentRevision?:number;removeComment:boolean;suspend:boolean;durationDays:number|null;reason:string;confirmed:boolean}

export type AccountEmailStatus = { id:number; kind:'activation'|'recovery'|'google-approved'; state:'pending'|'sending'|'accepted'|'failed'|'cancelled'; revision:number; attempts:number; createdAt:string; acceptedAt:string|null }
