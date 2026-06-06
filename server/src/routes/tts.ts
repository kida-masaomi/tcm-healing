import { Router } from 'express';

const router = Router();

// TTS stub — primary TTS is client-side Web Speech API.
// This endpoint exists as fallback for browsers without good zh-CN voices.
router.get('/tts', async (req, res, next) => {
  try {
    const text = req.query.text as string;
    if (!text) {
      return res.status(400).json({ error: '请提供 text 参数' });
    }

    // Use Microsoft Edge TTS free endpoint
    const ttsUrl = `https://speech.microsoft.com/tts?voice=zh-CN-YunzeNeural&text=${encodeURIComponent(text)}`;

    // For now, return a message that client-side TTS should be used
    // Edge TTS requires SSR stream which adds complexity
    res.json({
      message: '请在浏览器端使用语音朗读功能',
      text
    });
  } catch (err) {
    next(err);
  }
});

export default router;
