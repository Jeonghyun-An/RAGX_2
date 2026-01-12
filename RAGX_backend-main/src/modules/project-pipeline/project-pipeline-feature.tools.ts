export interface PipelineTool {
  feature: string;
  name: string;
  description: string;
  metadata: {
    llm: string;
    category: string;
  };
}

const METADATA_LLM = {
  solar_pro: 'solar-pro',
  gemma3_4b: 'gemma3_4b',
  gemma3_12b: 'gemma3_12b',
};
const CATEGORYS = {
  continous: {
    category: 'continous',
    name: '이어말하기 검사',
    description:
      'A와 B가 주고받는 연속 대화에서, 현재 A의 발화가 이전 대화에 의존해 생략된 정보가 있는지를 검사합니다. 이전 대화를 기반으로 생략된 정보를 보완하여 발화를 재구성합니다.',
  },
  search_trigger: {
    category: 'search_trigger',
    name: '검색 필요성 판단',
    description:
      'A와 B가 주고받는 연속 대화에서, 현재 A의 발화가 이전 대화에 의존해 생략된 정보가 있는지를 검사합니다. 이전 대화를 기반으로 생략된 정보를 보완하여 발화를 재구성합니다.',
  },
  query_decomposition: {
    category: 'query_decomposition',
    name: '질문 분해',
    description:
      '복잡하거나 다중 의미를 포함한 질문을 더 단순하고 명확한 서브 질문들로 분해합니다. 이를 통해 각 하위 질문에 대해 보다 정확한 응답을 생성할 수 있도록 합니다.',
  },
  query_reduction: {
    category: 'query_reduction',
    name: '질문 축소',
    description:
      '현재 질문에서 불필요한 요소나 중복된 정보를 제거하여, 본질적인 질문의 핵심만을 남깁니다. 예: 반복된 수식어 제거, 문맥상 유추 가능한 부분 생략 등.',
  },
};

export const PIPELINE_TOOLS: PipelineTool[] = [
  // soalr
  {
    feature: 'solar_continous',
    name: CATEGORYS.continous.name,
    description: CATEGORYS.continous.description,
    metadata: {
      llm: METADATA_LLM.solar_pro,
      category: CATEGORYS.continous.category,
    },
  },
  {
    feature: 'solar_search_trigger',
    name: CATEGORYS.search_trigger.name,
    description: CATEGORYS.search_trigger.description,
    metadata: {
      llm: METADATA_LLM.solar_pro,
      category: CATEGORYS.search_trigger.category,
    },
  },
  {
    feature: 'solar_query_decomposition',
    name: CATEGORYS.query_decomposition.name,
    description: CATEGORYS.query_decomposition.description,
    metadata: {
      llm: METADATA_LLM.solar_pro,
      category: CATEGORYS.query_decomposition.category,
    },
  },
  {
    feature: 'solar_query_reduction',
    name: CATEGORYS.query_reduction.name,
    description: CATEGORYS.query_reduction.description,
    metadata: {
      llm: METADATA_LLM.solar_pro,
      category: CATEGORYS.query_reduction.category,
    },
  },

  // gemma3 4b
  {
    feature: 'gemma3_4b_continous',
    name: CATEGORYS.continous.name,
    description: CATEGORYS.continous.description,
    metadata: {
      llm: METADATA_LLM.gemma3_4b,
      category: CATEGORYS.continous.category,
    },
  },
  {
    feature: 'gemma3_4b_search_trigger',
    name: CATEGORYS.search_trigger.name,
    description: CATEGORYS.search_trigger.description,
    metadata: {
      llm: METADATA_LLM.gemma3_4b,
      category: CATEGORYS.search_trigger.category,
    },
  },
  {
    feature: 'gemma3_4b_query_decomposition',
    name: CATEGORYS.query_decomposition.name,
    description: CATEGORYS.query_decomposition.description,
    metadata: {
      llm: METADATA_LLM.gemma3_4b,
      category: CATEGORYS.query_decomposition.category,
    },
  },
  {
    feature: 'gemma3_4b_query_reduction',
    name: CATEGORYS.query_reduction.name,
    description: CATEGORYS.query_reduction.description,
    metadata: {
      llm: METADATA_LLM.gemma3_4b,
      category: CATEGORYS.query_reduction.category,
    },
  },

  // gemma3 12b
  {
    feature: 'gemma3_12b_continous',
    name: CATEGORYS.continous.name,
    description: CATEGORYS.continous.description,
    metadata: {
      llm: METADATA_LLM.gemma3_12b,
      category: CATEGORYS.continous.category,
    },
  },
  {
    feature: 'gemma3_12b_search_trigger',
    name: CATEGORYS.search_trigger.name,
    description: CATEGORYS.search_trigger.description,
    metadata: {
      llm: METADATA_LLM.gemma3_12b,
      category: CATEGORYS.search_trigger.category,
    },
  },
  {
    feature: 'gemma3_12b_query_decomposition',
    name: CATEGORYS.query_decomposition.name,
    description: CATEGORYS.query_decomposition.description,
    metadata: {
      llm: METADATA_LLM.gemma3_12b,
      category: CATEGORYS.query_decomposition.category,
    },
  },
  {
    feature: 'gemma3_12b_query_reduction',
    name: CATEGORYS.query_reduction.name,
    description: CATEGORYS.query_reduction.description,
    metadata: {
      llm: METADATA_LLM.gemma3_12b,
      category: CATEGORYS.query_reduction.category,
    },
  },
];

export const PipelineToolProvider = {
  provide: 'PIPELINE_TOOLS',
  useValue: PIPELINE_TOOLS,
};
