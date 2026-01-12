import { Inject, Injectable } from '@nestjs/common';
import { PipelineFeatureConfig, PipelineFeatureDispatcher } from './project-pipeline-feature.config';
import { PipelineConfig, PipelineFeature, RetrievalType } from './dto/base-project-pipeline-code.dto';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { DocumentSearchAxiosResponse } from '../project-document/dto/search.dto';
import { ChattingHistoryItem, ChattingHistoryItemFommated, ChattingProjectPipelineDto } from './dto/chattting-project-pipeline.dto';
import { PipelineTool } from './project-pipeline-feature.tools';
import { ChattingRoomSSEervice } from '../chatting-room/chatting-room-sse.service';
import fetch from 'node-fetch';
import { Readable } from 'stream';

type PipelineState = Record<string, any>;
interface PipelineIntegration {
  state: PipelineState;
  pipelines: PipelineFeature[];
  retrievalType: RetrievalType;
  chat: string;
  retrieval_evaluation: string;
  logs: Record<string, any>;
  permissionDocumentIds: number[];
  currentValue: any;
  isInternalVectorSearch: boolean;
  isSearchAll: boolean;
  isWebSearch: boolean;
  projectId: number;
  roomId: number;
}

@Injectable()
export class ProjectPipelineFeatureDispatcherService {
  private readonly chunkingAPI: AxiosInstance;
  private readonly agentAPI: AxiosInstance;
  private readonly agentAPI2: AxiosInstance;

  constructor(
    @Inject('PIPELINE_FEATURES')
    private readonly features: PipelineFeatureConfig[],

    @Inject('PIPELINE_TOOLS')
    private readonly tools: PipelineTool[],

    private readonly configService: ConfigService,
    private readonly chattinRoomSseService: ChattingRoomSSEervice,
  ) {
    const CHUNKING_URI = this.configService.get<string>('CHUNKING_URI');
    const AGENT_URI = this.configService.get<string>('AGENT_URI');
    const AGENT_URI2 = this.configService.get<string>('AGENT_URI2');

    this.chunkingAPI = axios.create({ baseURL: `http://${CHUNKING_URI}` });
    this.agentAPI = axios.create({ baseURL: `http://${AGENT_URI}` });
    this.agentAPI2 = axios.create({ baseURL: `http://${AGENT_URI2}` });
  }

  getTools() {
    return this.tools;
  }

  async pipeline(dto: ChattingProjectPipelineDto) {
    // 검색 타입, 외부 파이프라인
    const { retrieval_type, pipelines } = dto.config;

    // DB에서 조회된 검색 내역 데이터 가공
    const historyContextGroups = dto.historyContexts
      .map((item) => ({ role: item.role, message: item.message }))
      .reduce<{ current: ChattingHistoryItem[]; answer: ChattingHistoryItem[][] }>(
        (acc, item) => {
          if (item.role === 'assistant') {
            acc.answer.push([...acc.current, item]);
            acc.current = [];
            return acc;
          }
          acc.current = [...acc.current, item];
          return acc;
        },
        { current: [], answer: [] },
      )
      .answer.slice(-5)
      .flat(1);

    // 파이프라인 코어 상태관리
    const state: Record<string, any> = {
      userQuery: dto.questionText,
      historyContexts: historyContextGroups,
      searchContexts: [],
    };

    // 파이프라인 로그 기록
    const logs: Record<string, any> = {};

    // 최신 진행 데이터 기록
    let currentValue: any = state.userQuery;

    // 벡터 검색 여부 체크
    let isVectorSearch = true;

    // 파이프라인 데이터를 구성 파일에 설정해둔 내용과 매핑 처리
    const formmatedPipelines = pipelines.map((pipeline) => ({ ...pipeline, ...this.pipelineMapper(pipeline.feature) }));

    for (let pipelineIndex = 0; pipelineIndex < formmatedPipelines.length; pipelineIndex++) {
      const pipeline = formmatedPipelines[pipelineIndex];

      // 파이프라인을 순회하면서, 요청할 파라미터값을 현재 "코어 상태관리"와 매핑 처리 (payload 구축)
      let payloads: Record<string, any> = {};
      if (pipeline.payload) {
        for (let item of pipeline.payload) {
          if (item === 'user_query') {
            payloads['user_query'] = state.userQuery;
          } else if (item === 'current') {
            payloads['current'] = currentValue;
          } else if (item === 'history_contexts') {
            payloads['history_contexts'] = state.historyContexts;
          }
        }
      }

      let response: any = null;

      // 반환 데이터값이 "문자열"이고, 최신 데이터가 배열 형태의 데이터일 때, n번씩 요청 아닐 경우 한 번 요청
      if (pipeline.return_type === 'string') {
        if (Array.isArray(currentValue)) {
          let answer = [];
          for (let value of currentValue) {
            response = await this.dispatchFeature(pipeline.feature, { ...payloads, current: value });
            answer.push(value);
          }
          currentValue = answer;
        } else {
          response = await this.dispatchFeature(pipeline.feature, payloads);
          currentValue = response;
        }
      }
      // 반환 데이터값이 "참/거짓"이고, 파이프라인이 "검색 여부" 검토일 때, 순회를 여부가 필요없다고 판단할 경우 순회 중지
      else if (pipeline.return_type === 'boolean') {
        // NOTE: true(벡터DB 검색 필요없음), false(벡터DB 검색 필요함)
        if (pipeline.feature === 'search_trigger') {
          response = await this.dispatchFeature(pipeline.feature, { ...payloads });
          logs[pipeline.log_key] = response;
          if (pipeline.state_key) {
            state[pipeline.state_key] = currentValue;
          }

          if (response) {
            isVectorSearch = false;
            break;
          } else continue;
        }
      }
      // 반환 데이터값이 "리스트[문자열]"이면 요청 (리스트에 대한 예외처리가 없음)
      else if (pipeline.return_type === 'list[string]') {
        response = await this.dispatchFeature(pipeline.feature, { ...payloads });
        currentValue = response;
      }

      logs[pipeline.log_key] = currentValue;
      if (pipeline.state_key) {
        state[pipeline.state_key] = currentValue;
      }
    }

    // 벡터 검색 여부가 필요하다면 검색 진행
    if (isVectorSearch) {
      logs['retrieval'] = {};

      // 검색전 데이터를 배열이 아닐 경우 배열로 변경 처리
      if (!Array.isArray(currentValue)) {
        currentValue = [currentValue];
      }

      for (let value of currentValue) {
        let searchContexts = [];

        // 유저가 접근할 수 있는 문서가 있을 경우에만 벡터 검색 진행
        if (dto.permissionDocumentIds.length) {
          // 벡터 검색 핸들러를 통해 벡터 검색을 진행하고, 반환값을 적재
          let retrievalResponse = await this.handleRetrieval(
            dto.projectId,
            value,
            retrieval_type,
            dto.search_all,
            dto.permissionDocumentIds,
          );
          retrievalResponse = [...new Set(retrievalResponse.map((item) => item.id))].map(
            (id) => retrievalResponse.find((item) => item.id === id)!,
          );
          searchContexts = retrievalResponse.map((item) => item.contents);

          logs['retrieval'][value] ??= {};
          logs['retrieval'][value]['vector'] = retrievalResponse;
        }

        // 외부 웹 검색 옵션이 있을 경우, 검사하고 웹 검색을 진행
        if (dto.isWebSearch) {
          const evaluationResponse = await this.dispatchFeature('retrieval_evaluation', {
            user_query: state.userQuery,
            contexts: state.searchContexts,
          });
          logs['retrieval'][value]['retrieval_evaluation'] = evaluationResponse;
          searchContexts = evaluationResponse;
        }

        state.searchContexts.push(searchContexts);
      }
    }

    // 최종적으로는 LLM에게 채팅 전달
    const assistantResponse = await this.dispatchFeature('chat', {
      user_query: state.userQuery,
      history_contexts: state.historyContexts,
      search_contexts: state.searchContexts,
    });

    logs['goal'] = {
      user_query: state.user_query,
      history_context: state.historyContexts,
      search_contexts: state.searchContexts,
      answer: assistantResponse,
    };

    return [assistantResponse, logs];
  }

  /***
   * 파이프라인 옵션 (검색 여부, 채팅 LLM, RAG 파이프라인)
   * 파이프라인 로그 기록하기
   *
   * 01. RAG 파이프라인대로 내부 검색을 진행
   * 02. 외부 검색 진행
   * 03. 채팅 LLM 진행
   * 04. 스트리밍 채팅 고려 SSE 고려하기
   *
   * 중앙집중식 코어 함수가 파이프라인 상태와 진행 상황을 관리
   * 에이전트 카테고리별 동일한 파라미터와 반환값이 존재함 (단 LLM이 다르고, 스테이지별 들어가는 형태는 동일함)
   */
  async pipeline2(dto: ChattingProjectPipelineDto): Promise<[string, Record<string, any>]> {
    const historyContextGroups = dto.historyContexts
      .map((item) => ({ role: item.role, content: item.message }))
      .reduce<{ current: ChattingHistoryItemFommated[]; answer: ChattingHistoryItemFommated[][] }>(
        (acc, item) => {
          if (item.role === 'assistant') {
            acc.answer.push([...acc.current, item]);
            acc.current = [];
            return acc;
          }
          acc.current = [...acc.current, item];
          return acc;
        },
        { current: [], answer: [] },
      )
      .answer.slice(-5)
      .flat(1);

    const state: PipelineState = {
      userQuery: dto.questionText,
      historyContexts: historyContextGroups,
      searchContexts: [],
    };

    const logs: Record<string, any> = {};

    /*     const pipelines: PipelineFeature[] = [
      { feature: 'gemma3_4b_continous' },
      { feature: 'gemma3_4b_search_trigger' },
      { feature: 'gemma3_4b_query_decomposition' },
      { feature: 'gemma3_4b_query_reduction' },
    ];

    const retrievalType: RetrievalType = {
      category: 'hybrid',
      search_k: { output: 5, search: 5 },
      dense_embedding: { score: 0.5 },
      sparse_embedding: { score: 0.5 },
    };
 */
    const integration: PipelineIntegration = {
      state,
      logs,
      permissionDocumentIds: dto.permissionDocumentIds,
      chat: dto.config.chat,
      retrieval_evaluation: dto.config.retrieval_evaluation,
      pipelines: dto.config.pipelines,
      retrievalType: dto.config.retrieval_type,
      currentValue: state.userQuery,
      isInternalVectorSearch: true,
      isSearchAll: dto.search_all,
      isWebSearch: dto.isWebSearch,
      projectId: dto.projectId,
      roomId: dto.roomId,
    };

    await this.pipelineInternalSearch(integration);
    await this.pipelineExternalSearch();
    const assistantResponse = await this.pipelineSwitchLLM(integration);

    return [assistantResponse, integration.logs];
  }

  // NOTE: 파이프라인 내부 검색
  async pipelineInternalSearch(integration: PipelineIntegration) {
    await this.pipelineInternalQueryTrasnformer(integration);
    await this.pipelineInternalVectorSearch(integration);
  }

  // NOTE: 파이프라인 내부 검색용 (쿼리 변환)
  async pipelineInternalQueryTrasnformer(integration: PipelineIntegration) {
    const { state, pipelines, logs } = integration;
    const formmatedPipelines = pipelines.map((pipeline) => ({ ...pipeline, ...this.pipelineMapper(pipeline.feature) }));
    for (let pipeline of formmatedPipelines) {
      const { currentValue } = integration;
      this.chattinRoomSseService.call(integration.roomId, {
        logs: {},
        step: `파이프라인 (${pipeline.feature})`,
        fullText: '',
      });

      // 파이프라인을 순회하면서, 요청할 파라미터값을 현재 "코어 상태관리"와 매핑 처리 (payload 구축)
      let payloads: Record<string, any> = {};
      if (pipeline.payload) {
        for (let item of pipeline.payload) {
          if (item === 'user_query') {
            payloads['user_query'] = state.userQuery;
          } else if (item === 'current') {
            payloads['current'] = currentValue;
          } else if (item === 'history_contexts') {
            payloads['history_contexts'] = state.historyContexts;
          }
        }
      }

      let response: any = null;

      if (['solar_search_trigger', 'gemma3_4b_search_trigger', 'gemma3_12b_search_trigger'].includes(pipeline.feature)) {
        response = await this.dispatchFeature(pipeline.feature, { ...payloads });
        logs[pipeline.log_key] = response;

        if (!response) {
          integration.isInternalVectorSearch = false;
          break;
        } else continue;
      } else {
        const isCurrentArray = Array.isArray(currentValue);
        const items = isCurrentArray ? currentValue : [currentValue];
        const answer = [];

        for (let value of items) {
          response = await this.dispatchFeature(pipeline.feature, { ...payloads, current: value });
          const responseItems = Array.isArray(response) ? response : [response];

          answer.push(...responseItems);
        }

        if (pipeline.return_type === 'list[string]') {
          integration.currentValue = answer;
        } else {
          integration.currentValue = isCurrentArray ? answer : answer[0];
        }
      }

      if (pipeline.state_key) {
        state[pipeline.state_key] = integration.currentValue;
      }
      logs[pipeline.log_key] = integration.currentValue;
    }
  }

  // NOTE: 파이프라인 내부 검색용 (벡터 검색)
  async pipelineInternalVectorSearch(integration: PipelineIntegration) {
    if (integration.isInternalVectorSearch) {
      let { currentValue, retrievalType, permissionDocumentIds, isWebSearch } = integration;
      this.chattinRoomSseService.call(integration.roomId, {
        logs: {},
        step: `파이프라인 (벡터검색)`,
        fullText: '',
      });

      // 검색전 데이터를 배열이 아닐 경우 배열로 변경 처리
      if (!Array.isArray(currentValue)) {
        currentValue = [currentValue];
      }

      for (let value of currentValue) {
        let searchContexts = [];
        integration.logs['retrieval'] ??= {};

        // 유저가 접근할 수 있는 문서가 있을 경우에만 벡터 검색 진행
        if (permissionDocumentIds.length) {
          // 벡터 검색 핸들러를 통해 벡터 검색을 진행하고, 반환값을 적재
          let retrievalResponse = await this.handleRetrieval(integration.projectId, value, retrievalType, true, permissionDocumentIds);
          retrievalResponse = [...new Set(retrievalResponse.map((item) => item.id))].map(
            (id) => retrievalResponse.find((item) => item.id === id)!,
          );
          searchContexts = retrievalResponse.map((item) => item.contents);

          integration.logs['retrieval'][value] ??= {};
          integration.logs['retrieval'][value]['vector'] = retrievalResponse;
        }

        // 외부 웹 검색 옵션이 있을 경우, 검사하고 웹 검색을 진행
        if (isWebSearch) {
          this.chattinRoomSseService.call(integration.roomId, {
            logs: {},
            step: `파이프라인 (웹 검색)`,
            fullText: '',
          });

          const retrievalEvaluationMapper = new Map([
            ['solar-pro', 'solar_retrieval_evaluation'],
            ['gemma3_4b', 'gemma3_4b_retrieval_evaluation'],
            ['gemma3_12b', 'gemma3_12b_retrieval_evaluation'],
          ]);
          const featureName =
            retrievalEvaluationMapper.get(integration.retrieval_evaluation) ?? retrievalEvaluationMapper.get('solar-pro')!;

          const evaluationResponse = await this.dispatchFeature(featureName, {
            user_query: integration.state.userQuery,
            contexts: integration.state.searchContexts,
          });
          integration.logs['retrieval'][value] ??= {};
          integration.logs['retrieval'][value]['retrieval_evaluation'] = evaluationResponse;
          searchContexts = evaluationResponse;
        }

        integration.state.searchContexts.push(searchContexts);
      }
    }
  }

  // NOTE: 파이프라인 외부 검색
  pipelineExternalSearch() {}

  // NOTE: 파이프라인 스위치 LLM
  async pipelineSwitchLLM(integration: PipelineIntegration) {
    // 최종적으로는 LLM에게 채팅 전달
    const { state, logs } = integration;

    const chatMapper = new Map([
      ['solar-pro', 'solar_chat'],
      ['gemma3_4b', 'gemma3_4b_chat'],
      ['gemma3_12b', 'gemma3_12b_chat'],
    ]);

    let fullText = '';
    let debounceTimer: NodeJS.Timeout | null = null;

    const gemma_prompt = `당신은 사용자의 질문에 답변하는 AI 어시스턴트입니다.
검색 내용과 이전 대화 내역을 기반으로 자연스럽게 사용자 질문에 대답하세요.
대답은 대화하는 형식으로 진행하며 최대한 자세하게 설명해주세요.

질문에 대한 답변만 해줘
** 500자 이내로 작성해 **

### 검색 내용
${JSON.stringify(state.searchContexts)}

### 이전 대화 내역
${JSON.stringify(state.historyContexts)}

### 사용자의 질문
${state.userQuery}`;

    if (['gemma3_4b', 'gemma3_12b'].includes(integration.chat)) {
      const gemma_paths = new Map([
        ['gemma3_4b', 'http://192.168.0.123:27010/gemma_3_4b'],
        ['gemma3_12b', 'http://192.168.0.123:27011/gemma_3_12b'],
      ]);

      await new Promise(async (resolve) => {
        const response = await fetch(gemma_paths.get(integration.chat)!, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            prompt: gemma_prompt,
            streaming: true,
          }),
        });

        const decoder = new TextDecoder();
        response.body.on('data', (chunk) => {
          if (debounceTimer) clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => {
            resolve(null);
          }, 1000);

          const text = decoder.decode(chunk, { stream: true });
          fullText += text;
          this.chattinRoomSseService.call(integration.roomId, {
            logs: {},
            step: `LLM 답변`,
            fullText,
          });
        });
      });
    } else if (integration.chat === 'solar-pro') {
      await new Promise(async (resolve) => {
        const solarResponse = await fetch('https://api.upstage.ai/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer up_cyM2Ajc0N3iYvaDIAIS4XtOaElBfC`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'solar-pro',
            messages: [
              {
                role: 'user',
                content: `당신은 사용자의 질문에 답변하는 AI 어시스턴트입니다.
검색 내용과 이전 대화 내역을 기반으로 자연스럽게 사용자 질문에 대답하세요.
대답은 대화하는 형식으로 진행하며 최대한 자세하게 설명해주세요.

--- 검색 내용 ---

\`\`\`json
${JSON.stringify(state.searchContexts)}
\`\`\`

--- 이전 대화 내역 ---

\`\`\`json
${JSON.stringify(state.historyContexts)}
\`\`\`

--- 사용자의 질문 ---
${state.userQuery}

--- 답변 포맷 ---

- 문자로 답변해주세요
- **답변 포맷에 맞게 대답해주세요.**
`,
              },
            ],
            stream: true,
          }),
        });
        const stream = solarResponse.body as Readable;

        for await (const chunk of stream) {
          const raw = chunk.toString();
          const lines = raw.split('\n');
          if (debounceTimer) clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => {
            resolve(null);
          }, 1000);

          for (const line of lines) {
            if (line.startsWith('data:')) {
              const jsonString = line.replace(/^data:\s*/, '');
              try {
                const parsed = JSON.parse(jsonString);
                const content = parsed.choices?.[0]?.delta?.content;

                if (content === undefined) continue;

                fullText += content;
                if (content) {
                  this.chattinRoomSseService.call(integration.roomId, {
                    logs: {},
                    step: `LLM 답변`,
                    fullText,
                  });
                }
              } catch (e) {
                console.error('JSON parse error:', e);
              }
            }
          }
        }
      });
    }

    logs['goal'] = {
      user_query: state.userQuery,
      history_context: state.historyContexts,
      search_contexts: state.searchContexts,
      answer: fullText,
    };

    this.chattinRoomSseService.call(integration.roomId, {
      logs: logs,
      step: `완료`,
      fullText,
    });

    return fullText;
  }

  pipelineMapper(featureName: string) {
    const feature = this.features.find((item) => item.feature === featureName);
    if (!feature) {
      throw new Error(`Unknown feature: ${featureName}`);
    }
    return feature;
  }

  async dispatchFeature(featureName: string, payload: Record<string, any>): Promise<any> {
    switch (featureName) {
      case 'continous':
      case 'solar_continous':
        return this.handleSolarContinous({
          user_query: payload.user_query,
          history_contexts: payload.history_contexts,
        });
      case 'search_trigger':
      case 'solar_search_trigger':
        return this.handleSolarSearchTrigger({
          user_query: payload.user_query,
        });
      case 'query_decomposition':
      case 'solar_query_decomposition':
        return this.handleSolarQueryDecomposition({
          user_query: payload.user_query,
        });
      case 'query_reduction':
      case 'solar_query_reduction':
        return this.handleSolarQueryReduction({
          user_query: payload.current,
        });
      case 'retrieval_evaluation':
      case 'solar_retrieval_evaluation':
        return this.handleSolarRetrievalEvaluation({
          user_query: payload.user_query,
          contexts: payload.contexts,
        });
      case 'chat':
      case 'solar_chat':
        return this.handleSolarChat({
          user_query: payload.user_query,
          history_contexts: payload.history_contexts,
          search_contexts: payload.search_contexts,
        });
      // gmmea3 4b
      case 'gemma3_4b_continous':
        return this.handleGemma3_4BContinous({
          user_query: payload.user_query,
          history_contexts: payload.history_contexts,
        });
      case 'gemma3_4b_search_trigger':
        return this.handleGemma3_4BSearchTrigger({
          user_query: payload.user_query,
        });
      case 'gemma3_4b_query_decomposition':
        return this.handleGemma3_4BQueryDecomposition({
          user_query: payload.user_query,
        });
      case 'gemma3_4b_query_reduction':
        return this.handleGemma3_4BQueryReduction({
          user_query: payload.current,
        });
      case 'gemma3_4b_retrieval_evaluation':
        return this.handleGemma3_4BRetrievalEvaluation({
          user_query: payload.user_query,
          contexts: payload.contexts,
        });
      case 'gemma3_4b_chat':
        return this.handleGemma3_4BChat({
          user_query: payload.user_query,
          history_contexts: payload.history_contexts,
          search_contexts: payload.search_contexts,
        });
      // gmmea3 12B
      case 'gemma3_12b_continous':
        return this.handleGemma3_12BContinous({
          user_query: payload.user_query,
          history_contexts: payload.history_contexts,
        });
      case 'gemma3_12b_search_trigger':
        return this.handleGemma3_12BSearchTrigger({
          user_query: payload.user_query,
        });
      case 'gemma3_12b_query_decomposition':
        return this.handleGemma3_12BQueryDecomposition({
          user_query: payload.user_query,
        });
      case 'gemma3_12b_query_reduction':
        return this.handleGemma3_12BQueryReduction({
          user_query: payload.current,
        });
      case 'gemma3_12b_retrieval_evaluation':
        return this.handleGemma3_12BRetrievalEvaluation({
          user_query: payload.user_query,
          contexts: payload.contexts,
        });
      case 'gemma3_12b_chat':
        return this.handleGemma3_12BChat({
          user_query: payload.user_query,
          history_contexts: payload.history_contexts,
          search_contexts: payload.search_contexts,
        });
      default:
        throw new Error(`Handler not implemented for feature: ${featureName}`);
    }
  }

  // NOTE: solar
  async handleSolarContinous(payload: any) {
    const response = await this.agentAPI2.post<{ message: string }>('/agents/solar/continuous', payload);
    return response.data['message'];
  }
  async handleSolarSearchTrigger(payload: any) {
    const response = await this.agentAPI2.post<{ message: boolean }>('/agents/solar/search_trigger', payload);
    return response.data['message'];
  }
  async handleSolarQueryDecomposition(payload: any) {
    const response = await this.agentAPI2.post<{ message: string[] }>('/agents/solar/query_decomposition', payload);
    return response.data['message'];
  }
  async handleSolarQueryReduction(payload: any) {
    const response = await this.agentAPI2.post<{ message: string }>('/agents/solar/query_reduction', payload);
    return response.data['message'];
  }
  async handleSolarRetrievalEvaluation(payload: any) {
    const response = await this.agentAPI2.post<{ message: string }>('/agents/solar/retrieval_evaluation', payload);
    return response.data['message'];
  }
  async handleSolarChat(payload: any) {
    const response = await this.agentAPI2.post<{ message: string }>('/agents/solar/chat', payload);
    return response.data['message'];
  }
  // NOTE: gemma3 4b
  async handleGemma3_4BContinous(payload: any) {
    const response = await this.agentAPI2.post<{ message: string }>('/agents/gemma3_4b/continuous', payload);
    return response.data['message'];
  }
  async handleGemma3_4BSearchTrigger(payload: any) {
    const response = await this.agentAPI2.post<{ message: boolean }>('/agents/gemma3_4b/search_trigger', payload);
    return response.data['message'];
  }
  async handleGemma3_4BQueryDecomposition(payload: any) {
    const response = await this.agentAPI2.post<{ message: string[] }>('/agents/gemma3_4b/query_decomposition', payload);
    return response.data['message'];
  }
  async handleGemma3_4BQueryReduction(payload: any) {
    const response = await this.agentAPI2.post<{ message: string }>('/agents/gemma3_4b/query_reduction', payload);
    return response.data['message'];
  }
  async handleGemma3_4BRetrievalEvaluation(payload: any) {
    const response = await this.agentAPI2.post<{ message: string }>('/agents/gemma3_4b/retrieval_evaluation', payload);
    return response.data['message'];
  }
  async handleGemma3_4BChat(payload: any) {
    const response = await this.agentAPI2.post<{ message: string }>('/agents/gemma3_4b/chat', payload);
    return response.data['message'];
  }
  // NOTE: gemma3 4b
  async handleGemma3_12BContinous(payload: any) {
    const response = await this.agentAPI2.post<{ message: string }>('/agents/gemma3_12b/continuous', payload);
    return response.data['message'];
  }
  async handleGemma3_12BSearchTrigger(payload: any) {
    const response = await this.agentAPI2.post<{ message: boolean }>('/agents/gemma3_12b/search_trigger', payload);
    return response.data['message'];
  }
  async handleGemma3_12BQueryDecomposition(payload: any) {
    const response = await this.agentAPI2.post<{ message: string[] }>('/agents/gemma3_12b/query_decomposition', payload);
    return response.data['message'];
  }
  async handleGemma3_12BQueryReduction(payload: any) {
    const response = await this.agentAPI2.post<{ message: string }>('/agents/gemma3_12b/query_reduction', payload);
    return response.data['message'];
  }
  async handleGemma3_12BRetrievalEvaluation(payload: any) {
    const response = await this.agentAPI2.post<{ message: string }>('/agents/gemma3_12b/retrieval_evaluation', payload);
    return response.data['message'];
  }
  async handleGemma3_12BChat(payload: any) {
    const response = await this.agentAPI2.post<{ message: string }>('/agents/gemma3_12b/chat', payload);
    return response.data['message'];
  }

  async handleRetrieval(
    projectId: number,
    search_text: string,
    retrievalOptions: RetrievalType,
    search_all: boolean,
    permissionDocumentIds: number[],
  ) {
    const retrieval_type: {
      search_k: { search: number; output: number };
      dense_embedding?: { score: number };
      sparse_embedding?: { score: number };
    } = {
      search_k: { search: retrievalOptions.search_k.search ?? 3, output: retrievalOptions.search_k.output ?? 3 },
    };

    if (retrievalOptions.category === 'dense') {
      retrieval_type.dense_embedding = { score: retrievalOptions.dense_embedding?.score ?? 1 };
    } else if (retrievalOptions.category === 'sparse') {
      retrieval_type.sparse_embedding = { score: retrievalOptions.sparse_embedding?.score ?? 1 };
    } else if (retrievalOptions.category === 'hybrid') {
      retrieval_type.dense_embedding = { score: retrievalOptions.dense_embedding?.score ?? 1 };
      retrieval_type.sparse_embedding = { score: retrievalOptions.sparse_embedding?.score ?? 1 };
    }

    const response = await this.chunkingAPI.post<DocumentSearchAxiosResponse[]>('/retrievals', {
      project_id: `${projectId}`,
      search_text: search_text,
      retrieval_type: retrieval_type,
      search_all: search_all,
      document_ids: permissionDocumentIds,
    });

    return response.data.map((item) => ({ distance: item.distance, ...item.entity.metadata }));
  }
}
