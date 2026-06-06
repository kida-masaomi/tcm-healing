import { Router } from 'express';
import { chat, analyze } from '../services/deepseek.js';

const router = Router();

router.post('/chat', async (req, res, next) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: '请提供消息列表' });
    }

    // Filter out system messages before sending
    const userMessages = messages.filter(
      (m: { role: string }) => m.role === 'user' || m.role === 'assistant'
    );

    const content = await chat(userMessages);
    res.json({ message: { role: 'assistant', content } });
  } catch (err) {
    next(err);
  }
});

router.post('/analyze', async (req, res, next) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: '请提供消息列表' });
    }

    const result = await analyze(messages);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
