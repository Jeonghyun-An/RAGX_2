export class DocumentSearchBody {
  search_k?: number;
  output_k?: number;
  dense_score?: number;
  sparse_score?: number;
  search_text!: string;
  category!: 'dense' | 'sparse' | 'hybrid';
  search_all!: boolean;
  document_ids!: number[];
}

export class DocumentSearchAxiosResponse {
  id!: number;
  distance!: number;
  entity!: { document_id: number; metadata: { id: number; contents: string; element_ids: number[]; chunks: string }; id: number };
}
