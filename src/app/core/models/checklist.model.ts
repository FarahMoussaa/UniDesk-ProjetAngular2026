import { Procedure, UniversityService } from './service.model';

export interface DocumentTemplate {
  fileName: string;
  content: string;
}

export interface RequiredDocument {
  id: number;
  procedureId: number;
  name: string;
  description: string;
  required: boolean;
  instructions: string;
  template?: DocumentTemplate;
}

export interface ChecklistProgress {
  id: string;
  studentId: string;
  procedureId: number;
  checkedDocumentIds: number[];
}

/** A procedure with its parent service embedded (json-server `_expand=service`). */
export interface ProcedureWithService extends Procedure {
  service?: UniversityService;
}
