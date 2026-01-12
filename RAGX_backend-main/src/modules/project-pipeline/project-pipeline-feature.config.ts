export interface PipelineFeatureConfig {
  feature: string;
  log_key: string;
  state_key?: string;
  payload?: string[];
  return_type: 'string' | 'boolean' | 'list[string]';
  last_retrial_level: boolean;
}

export const PIPELINE_FEATURES: PipelineFeatureConfig[] = [
  {
    feature: 'continous',
    log_key: 'continous_text',
    state_key: 'userQuery',
    return_type: 'string',
    payload: ['user_query', 'history_contexts'],
    last_retrial_level: true,
  },
  {
    feature: 'search_trigger',
    log_key: 'search_trigger',
    return_type: 'boolean',
    payload: ['user_query'],
    last_retrial_level: true,
  },
  {
    feature: 'query_decomposition',
    log_key: 'query_decomposition',
    return_type: 'list[string]',
    payload: ['user_query'],
    last_retrial_level: true,
  },
  {
    feature: 'query_reduction',
    log_key: 'query_reduction',
    return_type: 'string',
    payload: ['current'],
    last_retrial_level: true,
  },
  // soalr
  {
    feature: 'solar_continous',
    log_key: 'continous',
    state_key: 'userQuery',
    return_type: 'string',
    payload: ['user_query', 'history_contexts'],
    last_retrial_level: true,
  },
  {
    feature: 'solar_query_decomposition',
    log_key: 'query_decomposition',
    return_type: 'list[string]',
    payload: ['user_query'],
    last_retrial_level: true,
  },
  {
    feature: 'solar_query_reduction',
    log_key: 'query_reduction',
    return_type: 'string',
    payload: ['current'],
    last_retrial_level: true,
  },
  {
    feature: 'solar_search_trigger',
    log_key: 'search_trigger',
    return_type: 'boolean',
    payload: ['user_query'],
    last_retrial_level: true,
  },
  // gemma3 4b
  {
    feature: 'gemma3_4b_continous',
    log_key: 'continous',
    state_key: 'userQuery',
    return_type: 'string',
    payload: ['user_query', 'history_contexts'],
    last_retrial_level: true,
  },
  {
    feature: 'gemma3_4b_query_decomposition',
    log_key: 'query_decomposition',
    return_type: 'list[string]',
    payload: ['user_query'],
    last_retrial_level: true,
  },
  {
    feature: 'gemma3_4b_query_reduction',
    log_key: 'query_reduction',
    return_type: 'string',
    payload: ['current'],
    last_retrial_level: true,
  },
  {
    feature: 'gemma3_4b_search_trigger',
    log_key: 'search_trigger',
    return_type: 'boolean',
    payload: ['user_query'],
    last_retrial_level: true,
  },
  // gemma3 12b
  {
    feature: 'gemma3_12b_continous',
    log_key: 'continous',
    state_key: 'userQuery',
    return_type: 'string',
    payload: ['user_query', 'history_contexts'],
    last_retrial_level: true,
  },
  {
    feature: 'gemma3_12b_query_decomposition',
    log_key: 'query_decomposition',
    return_type: 'list[string]',
    payload: ['user_query'],
    last_retrial_level: true,
  },
  {
    feature: 'gemma3_12b_query_reduction',
    log_key: 'query_reduction',
    return_type: 'string',
    payload: ['current'],
    last_retrial_level: true,
  },
  {
    feature: 'gemma3_12b_search_trigger',
    log_key: 'search_trigger',
    return_type: 'boolean',
    payload: ['user_query'],
    last_retrial_level: true,
  },
];

export const PipelineFeatureProvider = {
  provide: 'PIPELINE_FEATURES',
  useValue: PIPELINE_FEATURES,
};

export interface PipelineFeatureDispatcher {
  log_key: string;
  state_key?: string;
  return_type: 'string' | 'boolean' | 'list[string]';
  last_retrial_level: boolean;
  response: any;
}
