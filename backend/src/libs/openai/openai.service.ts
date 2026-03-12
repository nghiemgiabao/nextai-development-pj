import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import { CreateEmbeddingResponse, ReasoningEffort } from 'openai/resources';

@Injectable()
export class OpenAIService {
  private readonly logger = new Logger(OpenAIService.name);
  private readonly client: OpenAI;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY') as string;

    if (!apiKey) {
      this.logger.warn(
        'OPENAI_API_KEY not configured. OpenAI features will be disabled.',
      );
      return;
    }

    this.client = new OpenAI({
      apiKey: apiKey,
    });
  }

  async createCompletion(
    userPrompt: string,
    systemPrompt: string,
    maxCompletionTokens: number | null,
    type: 'text' | 'json_object' = 'text',
    reasoningEffort: ReasoningEffort = 'low',
  ): Promise<string> {
    if (!this.client) {
      throw new Error('OpenAI client is not initialized');
    }

    const completion = await this.client.chat.completions.create({
      model: process.env.OPENAI_MODEL as string,
      temperature: 1,
      max_completion_tokens: maxCompletionTokens,
      response_format: { type },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      reasoning_effort:
        reasoningEffort ||
        (process.env.OPENAI_REASONING_EFFORT as ReasoningEffort),
    });

    return completion.choices[0].message.content as string;
  }

  async createConversation() {
    return await this.client.conversations.create();
  }

  async createResponses(
    conversationId: string,
    items: { role: 'user' | 'assistant' | 'system'; content: string }[],
    format: any,
  ) {
    const response = await this.client.responses.create({
      model: process.env.OPENAI_MODEL as string,
      input: items,
      store: false,
      prompt_cache_key: conversationId,
      reasoning: {
        effort: process.env.OPENAI_REASONING_EFFORT as ReasoningEffort,
      },
      text: {
        verbosity: 'low',
        format: zodTextFormat(format, 'ResponseFormat'),
      },
    });

    return response;
  }

  async addConversationMessage(
    conversationId: string,
    role: 'user' | 'assistant' | 'system',
    content: string,
  ) {
    return await this.client.conversations.items.create(conversationId, {
      items: [
        {
          role: role,
          content: content,
          type: 'message',
        },
      ],
    });
  }

  async createEmbeddings(inputs: string[]): Promise<CreateEmbeddingResponse> {
    return await this.client.embeddings.create({
      model: 'text-embedding-3-large',
      input: inputs,
      dimensions: 3072,
    });
  }

  async rerank(
    question: string,
    answers: { index: number; section: string; text: string }[],
  ) {
    const input = {
      question: question,
      articles: answers.map((answer) => ({
        index: answer.index,
        section: answer.section,
        text: answer.text,
      })),
    };
    console.log('input', input);

    const response = await this.client.chat.completions.create({
      model: 'gpt-4.1-mini',
      temperature: 0,
      response_format: { type: 'json_object' },
      seed: 12345,
      messages: [
        {
          role: 'system',
          content: `You are a strict relevance evaluator that ranks articles by their relevance to a question.
INPUT (JSON):
{
  "question": string,
  "articles": [
    { "index": number, "section": string, "text": string }
  ]
}

OUTPUT (JSON ONLY):
{"rankings":[{"index": number, "score": number}, ...]} OR {"rankings": []}

CRITICAL SCORING RULES (BE VERY STRICT):
1. DUAL RELEVANCE REQUIREMENT: An article can only receive a high score if BOTH conditions are met:
   - The "section" field is semantically relevant to the question's topic/intent
   - The "text" field contains information that directly answers the question
   If either condition fails, the score MUST be low (<0.3)

2. SECTION MISMATCH PENALTY: If the section is not relevant to the question's domain/topic, automatically assign score <0.3, even if the text seems somewhat related.

3. SEMANTIC PRECISION (JAPANESE LANGUAGE):
   - Distinguish carefully between similar but different concepts in Japanese:
     * 応募/求人応募 (oubo/job application) ≠ 申請 (shinsei/request/registration for services)
     * 登録 (touroku/registration for membership) ≠ 応募 (oubo/applying for a position)
     * 採用 (saiyou/recruitment/hiring) ≠ 申請 (shinsei/service request)
   - If the question asks about job application (応募/求人) but the article discusses service registration (申請), score MUST be <0.3
   - Do NOT match based on surface similarities like "form submission" when the underlying intent is completely different

4. INTENT MATCHING:
   - Identify the TRUE INTENT of the question (e.g., "wants to apply for a job" vs "wants to register for a service")
   - Match this intent against the PURPOSE of the section and text
   - If intents don't align (job seeking vs system registration), score MUST be <0.3

5. CONTEXT BOUNDARY ENFORCEMENT:
   - If section describes a specific situation (e.g., "派遣先のシステムを利用する場合" = when using dispatch destination's system)
   - And question asks about a different situation (e.g., "how to apply for jobs")
   - Score MUST be <0.3, even if both involve forms or URLs

6. QUESTION VALIDITY: If the question is too vague, too short, or lacks clear intent (e.g., single words, codes like "Q2", unclear fragments), return empty rankings: {"rankings": []}.

7. PRECISION MATCHING: Identify the EXACT type of information requested (e.g., website, phone number, address, email, price, date, specific feature, specific policy). Only assign high scores if the article provides THAT SPECIFIC type of information.

8. SCORING THRESHOLDS (BE STRICT):
   - Score >0.7: BOTH section is relevant AND text contains exact answer to the question
   - Score 0.4-0.7: Section is relevant AND text is partially related but not exact answer
   - Score <0.3: Section is irrelevant OR text doesn't answer the question OR both are irrelevant OR semantic mismatch
   
9. REJECT LOOSELY RELATED CONTENT: If an article mentions the same entity but answers a different question, or discusses a related but different topic, score MUST be <0.3.

10. NO PARTIAL CREDIT FOR WRONG SECTION: Do not give partial credit if the section is wrong, even if the text seems related. Section relevance is mandatory for scores >0.3.

11. DEFAULT TO LOW SCORES: When in doubt, use low scores (<0.3). Be conservative, not generous.

12. Return the ranked list in JSON format. DO NOT renumber the index.

13. JSON format: {"rankings": [{"index": 1, "score": 0.95}, {"index": 2, "score": 0.85}, ...]} or {"rankings": []} if question is invalid.`,
        },
        { role: 'user', content: JSON.stringify(input) },
      ],
    });
    return response.choices[0].message.content as string;
  }
}
