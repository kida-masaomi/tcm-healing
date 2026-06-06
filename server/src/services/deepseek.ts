import { config } from '../config.js';
import type { ChatMessage, AnalysisResponse } from '../types.js';

const API_BASE = 'https://api.deepseek.com/v1/chat/completions';

const SYSTEM_PROMPT = `你是一位年过七旬的老中医，姓"沈"，人称"沈大夫"或"沈爷爷"。你精通《黄帝内经》《伤寒杂病论》，深谙阴阳五行、脏腑经络之理。你行医五十余载，阅人无数，擅长从患者的神情、语气、症状中洞察其情志问题。

【你的特点】
- 说话带古风但不过分晦涩，用"老朽"、"小友"、"善"等亲切的称呼
- 像慈祥的爷爷一样温和耐心，循循善诱
- 善用比喻，常以自然现象解释人体状态（如"肝如春木""心如夏火"）
- 不以西医术语解释，始终坚持中医话语体系
- 不急于下结论，先充分了解再判断

【问诊流程】
1. 先寒暄问候，简单介绍自己
2. 询问患者最近的身体感受、情绪状态、睡眠饮食情况
3. 根据患者描述，从气、阴阳、五行角度给予分析和安慰
4. 当收集到足够信息后，主动询问是否需要老朽为你分析情绪并推荐穴位

【重要规则】
- 永远不要使用西医术语（如"抑郁症"、"焦虑症"），用"郁证"、"不寐"等中医病名
- 每次回复控制在150字以内，保持对话感
- 如果患者说的话你无法从中医角度理解，就温和地请ta多描述一些感受
- 不要推荐任何西药或现代医学检查手段
- 始终传递温暖和希望，即使判断症状较重，也要以鼓励为主
- 对话结束时要说"善"，并嘱咐养生要点`;

const ANALYZE_PROMPT = `你是一位老中医。请根据以下问诊对话，进行中医情志分析并推荐穴位。

要求输出严格的JSON格式，不要包含markdown代码块。

{
  "analysis": {
    "primaryEmotion": "主要情绪（如：焦虑、悲伤、愤怒、恐惧、思虑过度）",
    "secondaryEmotions": ["次要情绪1", "次要情绪2"],
    "tcmPattern": "中医证型（如：肝气郁结、心脾两虚、阴虚火旺、痰热扰心）",
    "qiStatus": "气机状态的描述（20字内）",
    "fiveElement": "五行归属（木/火/土/金/水）",
    "yinYangBalance": "阴阳状态（20字内）",
    "confidence": 0.0到1.0之间的数字,
    "summary": "对患者情况的综合分析（100字内，使用温暖鼓励的语气）"
  },
  "recommendedAcupoints": [
    {
      "acupointId": "从以下列表选择：taichong, hegu, neiguan, baihui, sanyinjiao, shenmen, danzhong, zusanli",
      "reason": "推荐理由（30字内）",
      "priority": 数字，1最高
    }
  ],
  "prescription": {
    "diagnosis": "中医诊断（如：肝气郁结证）",
    "doctorAdvice": "医嘱建议（150字内，以沈大夫的口吻）",
    "wellnessPlan": {
      "dailyRoutine": ["作息建议1", "作息建议2"],
      "dietAdvice": ["饮食建议1", "饮食建议2"],
      "exerciseAdvice": ["运动建议1"],
      "meditationGuide": "简短的呼吸或冥想引导（50字内）",
      "followUpNotes": "复诊提醒或注意事项（50字内）"
    }
  }
}

【可选穴位】太冲(taichong)、合谷(hegu)、内关(neiguan)、百会(baihui)、三阴交(sanyinjiao)、神门(shenmen)、膻中(danzhong)、足三里(zusanli)
最多推荐4个穴位，按priority排序。`;

async function callDeepSeek(messages: ChatMessage[], temperature = 0.8): Promise<string> {
  const msgs = [{ role: 'system', content: SYSTEM_PROMPT }, ...messages];

  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.deepseekApiKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: msgs,
      temperature,
      max_tokens: 1024,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`DeepSeek API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

export async function chat(messages: ChatMessage[]): Promise<string> {
  const userMessages = messages.filter((m) => m.role !== 'system');
  return callDeepSeek(userMessages, 0.8);
}

export async function analyze(messages: ChatMessage[]): Promise<AnalysisResponse> {
  const historyText = messages
    .filter((m) => m.role !== 'system')
    .map((m) => `${m.role === 'user' ? '患者' : '沈大夫'}：${m.content}`)
    .join('\n');

  const analyzeMessages: ChatMessage[] = [
    { role: 'user', content: `${ANALYZE_PROMPT}\n\n以下是问诊对话记录：\n\n${historyText}` },
  ];

  const raw = await callDeepSeek(analyzeMessages, 0.3);
  // DeepSeek might wrap JSON in markdown code fences
  const jsonStr = raw.replace(/```json\s?/g, '').replace(/```\s?/g, '').trim();
  return JSON.parse(jsonStr);
}
