export interface PageSegment {
  pageNumber: number;
  split: 'full' | 'top_half' | 'bottom_half' | 'custom';
  customBoundaryPercent?: number; // e.g. 50%
  notes?: string;
}

export interface MasterPage {
  id: string;
  pageNumber: number; // sequential 1-based index in master file
  originalFileName: string;
  originalFileType: 'pdf' | 'docx' | 'doc';
  originalPageNumber: number;
  rotation: number; // 0, 90, 180, 270
  imageDataUrl: string; // rendered preview data url
  text: string; // text extracted from page
  width: number;
  height: number;
  hasSplitBoundary?: boolean;
  splitYPercent?: number; // visual split line percentage (default 50)
  assignedExamIds?: string[];
  autoStraightened?: boolean;
}

export interface ExamMetadata {
  id: string;
  subject: string;
  examTitle: string;
  date: string; // YYYY-MM-DD
  startPage: number;
  endPage: number;
  pageSegments: PageSegment[];
  courseCode?: string | null;
  academicTerm?: string | null;
  instructor?: string | null;
  totalMarks?: string | null;
  summary?: string;
  confidence: number;
  customOrderIndex: number;
  tags?: string[];
  department?: string;
  semester?: string;
  isContinuationOfPrevious?: boolean;
}

export type AppModuleKey = 'organizer' | 'pedagogy' | 'courses' | 'tutor';

export interface CourseDocument {
  id: string;
  subjectId: string;
  name: string;
  originalName: string;
  fileType: 'pdf' | 'docx' | 'doc' | 'image';
  uploadedAt: string;
  size: number;
  pageCount?: number;
  summary?: string;
  keyConcepts?: string[];
  extractedText?: string;
  previewImageDataUrl?: string;
}

export interface SubjectKnowledge {
  id: string;
  name: string;
  code?: string;
  color?: string;
  description?: string;
  createdAt: string;
  documentsCount?: number;
  documents?: CourseDocument[];
}

export interface TutorChatMessage {
  id: string;
  subjectId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: {
    docName: string;
    excerpt: string;
  }[];
}

export type StepKey = 'ingest' | 'inspect' | 'analyze' | 'verify' | 'classify' | 'export' | 'pedagogy';

export interface UploadedFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  status: 'pending' | 'processing' | 'ready' | 'error';
  errorMessage?: string;
  pageCount?: number;
}

export interface BatchProgressInfo {
  currentBatch: number;
  totalBatches: number;
  processedPages: number;
  totalPages: number;
  percentage: number;
  currentStatusText: string;
  retrying?: boolean;
  retryAttempt?: number;
  detectedCount: number;
}

export interface QuestionCorrection {
  questionNumber: string;
  questionText: string;
  points?: string;
  correctAnswer: string;
  pedagogicalExplanation: string;
  alternativeApproachesOrPitfalls?: string;
  topic?: string;
  verified?: boolean;
  pageNumber?: number;
}

export interface ExamCorrection {
  examId: string;
  subject: string;
  examTitle: string;
  date: string; // YYYY-MM-DD
  courseCode?: string | null;
  academicTerm?: string | null;
  instructor?: string | null;
  totalMarks?: string | null;
  sourcePages: number[];
  pedagogicalSummary: string;
  questions: QuestionCorrection[];
  generatedAt: string;
  modelUsed?: string;
}

export interface ClaudeSettings {
  apiKey: string;
  model: string;
  rememberKey: boolean;
}

export interface ExamSubjectForCorrection {
  id: string;
  subject: string;
  examTitle: string;
  date: string; // YYYY-MM-DD
  courseCode?: string | null;
  academicTerm?: string | null;
  instructor?: string | null;
  totalMarks?: string | null;
  summary?: string;
  sourcePages: number[];
  pages: {
    pageNumber: number;
    imageDataUrl: string;
    text?: string;
  }[];
}
