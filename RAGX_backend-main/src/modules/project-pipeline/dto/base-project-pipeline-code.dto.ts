export interface RetrievalType {
  category: 'dense' | 'sparse' | 'hybrid';
  search_k: { search: number; output: number };
  dense_embedding?: { score: number };
  sparse_embedding?: { score: number };
}

export interface PipelineFeature {
  feature: string;
  limit?: number;
  temperature?: number;
  history_limit?: number;
}

export interface PipelineConfig {
  retrieval_type: RetrievalType;
  pipelines: PipelineFeature[];
  chat: string;
  retrieval_evaluation: string;
}
